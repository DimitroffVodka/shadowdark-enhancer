/**
 * Shadowdark Enhancer — Item Drops
 *
 * Players drag items from their inventory onto the canvas to create
 * pickup-able item tokens. A pile is a token with no actor behind it: a player
 * picks it up by clicking it, the GM through the Token HUD. Piles from before
 * 0.27 were NPC actors and still pick up the old way.
 *
 * With Item Piles active this module leaves item drops to it.
 *
 * Light sources (torch, lantern, candle…) are excluded — the Shadowdark
 * system's own `dropCanvasData` hook (DropLightsourceHooks) already turns
 * a dropped light source into a `Light` actor/token and returns `false`,
 * so those drops never reach this handler. We also guard explicitly via
 * `item.isLight()` in case ordering ever changes.
 *
 * Ported from Vagabond Crawler. Shadowdark deltas: MODULE_ID source,
 * physical item-type whitelist (no `equipment` type in SD), capitalized
 * actor types (`Player`/`NPC`), and SessionRecap.logLoot in place of the
 * Vagabond LootTracker.
 *
 * SDE additions on top of the port:
 *  - Stackable items prompt the dropper for a quantity (1..available).
 *  - Pickup auto-stacks onto a matching item on the recipient (name + type)
 *    by bumping `system.quantity` instead of creating a duplicate stack.
 *  - The GM may drop items straight from the world/compendium (no owning
 *    actor); those drops skip the inventory-decrement step.
 */

import { MODULE_ID } from "../shared/module-id.mjs";
import { SessionRecap } from "../session-recap/session-recap.mjs";
import { esc } from "../shared/esc.mjs";
import { addToPurse } from "../shared/coins.mjs";
import { relayToGM, authorizeActorFor, refuseQuery, registerQuery, isActiveGM } from "../shared/gm-relay.mjs";
import { compactCard } from "../shared/chat-cards.mjs";
import { replaceModuleFlag } from "../shared/module-flags.mjs";
import { L } from "../shared/i18n.mjs";

/**
 * Scene flag holding what a pile really holds, keyed by the pile token's id (an old pile's actor id). Every player
 * owns a token with no actor, so its own flags are theirs to rewrite; pickup trusts only this copy, on a scene only
 * a GM can write.
 */
const pileKey = (id) => `pile-${id}`;

/** Token flag marking a pile token. */
const PILE_FLAG = "pile";

/** An old pile is an NPC actor carrying one of these flags. */
const legacyPileActor = (actor) =>
  (actor?.getFlag?.(MODULE_ID, "droppedItem") || actor?.getFlag?.(MODULE_ID, "droppedCoins")) ? actor : null;


/* -------------------------------------------- */
/*  Droppable Item Types                        */
/* -------------------------------------------- */

// Physical/inventory item types in the Shadowdark 4.x data model. Everything
// else (Spell, Talent, Class, Ancestry, Effect, NPC Attack/Feature, …) is not
// a tangible object and must not be droppable.
const DROPPABLE_TYPES = ["Armor", "Basic", "Gem", "Potion", "Scroll", "Wand", "Weapon"];

// Default art for a dropped coin pile.
const COIN_IMG = "icons/commodities/currency/coins-plain-stack-gold.webp";

/**
 * Fills "…needs a reload before X can land". Only the GM can create the token,
 * so an undelivered drop leaves the item gone from the player's sheet with
 * nothing on the canvas to show for it.
 */
const DROP_RELAY_LABEL = "SDE.loot.itemDrops.relayLabel";

/**
 * The one authenticated player→GM channel for drops and pickups, namespaced per
 * Foundry's convention (downtime-session.mjs:89).
 */
export const DROP_QUERY = `${MODULE_ID}.itemDrops`;

/** Human label for a coin bundle, e.g. "12 gp, 5 sp". */
function _coinLabel(c) {
  const parts = ["gp", "sp", "cp"].filter(k => (Number(c?.[k]) || 0) > 0).map(k => `${c[k]} ${k}`);
  return parts.length ? parts.join(", ") : "0 cp";
}

/**
 * True when the item is a Shadowdark light source. Prefers the system's own
 * `ItemSD#isLight()` document method; falls back to the schema field so a
 * plain item object (or a future API change) still resolves correctly.
 */
function _isLightSource(item) {
  if (typeof item?.isLight === "function") return item.isLight();
  return item?.system?.light?.isSource === true;
}

/* -------------------------------------------- */
/*  Item Drops Singleton                        */
/* -------------------------------------------- */

/**
 * Is a canvas point inside the GM's current view? The stage sits at the screen centre and the pivot is the
 * canvas point there (v14 board.mjs), so the view is the screen size divided by the zoom, around the pivot.
 * Anything missing counts as in view: better no pan than a pan from guessed numbers. Pure.
 * @param {{x:number,y:number}} point
 * @param {{x:number,y:number}} pivot  canvas.stage.pivot
 * @param {number} scale  canvas.stage.scale.x
 * @param {{width:number,height:number}} screen  canvas.app.renderer.screen
 */
export function pointInView(point, pivot, scale, screen) {
  if (!pivot || !(scale > 0) || !screen?.width || !screen?.height) return true;
  const halfW = screen.width / 2 / scale, halfH = screen.height / 2 / scale;
  return Math.abs(point.x - pivot.x) <= halfW && Math.abs(point.y - pivot.y) <= halfH;
}

export const ItemDrops = {

  registerSettings() {
    game.settings.register(MODULE_ID, "itemDropsEnabled", {
      name: "SDE.settings.itemDropsEnabled.name",
      hint: "SDE.settings.itemDropsEnabled.hint",
      scope: "world",
      config: false,
      type: Boolean,
      default: true,
    });
  },

  init() {
    if (!game.settings.get(MODULE_ID, "itemDropsEnabled")) return;

    // Hook: intercept item drops on canvas, then hoist ourselves to the FRONT
    // of the chain. Returning false only cancels handlers that run AFTER ours,
    // but Monk's Active Tiles registers its "item → Tile" handler at module-
    // eval time — before our init — so it sits ahead of us by default. Being
    // async, it commits to creating its Tile the moment it runs, regardless of
    // any later false. Running first lets us claim the physical-item drops we
    // own and stop Monk's (the stray second image) before it fires.
    const dropHookId = Hooks.on("dropCanvasData", (canvas, data) => this._onDropCanvas(canvas, data));
    this._hoistDropHook(dropHookId);

    // Hook: add pickup button to TokenHUD for dropped items
    Hooks.on("renderTokenHUD", (hud, html, tokenData) => this._onRenderTokenHUD(hud, html, tokenData));

    // A player has no HUD on a token with no actor (core asks for actor ownership), so clicking the pile offers it.
    Hooks.on("controlToken", (token, controlled) => this._onControlToken(token, controlled));
    // Every player owns a pile token; none of them should move or edit it.
    Hooks.on("preUpdateToken", (doc) => (!game.user.isGM && doc.getFlag(MODULE_ID, PILE_FLAG) ? false : undefined));
    // A pile the GM deletes by hand takes its record with it.
    Hooks.on("deleteToken", (doc) => {
      if (!isActiveGM() || !doc.getFlag(MODULE_ID, PILE_FLAG)) return;
      if (doc.parent?.getFlag(MODULE_ID, pileKey(doc.id)) !== undefined) doc.parent.unsetFlag(MODULE_ID, pileKey(doc.id));
    });

    // Player requests (they can't create actors/tokens) arrive as authenticated
    // queries. Registered on every client; only the one a query is addressed to
    // runs the handler, so a second GM or the always-on Bridge client can't
    // create a duplicate token or double-credit a pickup.
    registerQuery(DROP_QUERY, (data, { user } = {}) => ItemDrops.handleQuery(data, user));

    console.log(`${MODULE_ID} | Item Drops initialized.`);
  },

  /**
   * Query entry point — the ONLY way a player reaches a drop or pickup.
   *
   * @param {object} data  Action-discriminated payload. Ids and a quantity.
   * @param {User}   user  The AUTHENTICATED sender, from core's query context.
   * @returns {Promise<{ok: boolean, error?: string}>}
   */
  async handleQuery(data, user) {
    const refusal = refuseQuery(user, L("SDE.loot.itemDrops.queryLabel"));
    if (refusal) return refusal;
    if (data?.action === "itemDrop:create") return this._createDroppedItemToken(data, user);
    if (data?.action === "itemDrop:pickup") return this._handlePickup(data, user);
    return { ok: false, error: L("SDE.loot.itemDrops.error.unknownAction") };
  },

  /**
   * Move our just-registered `dropCanvasData` handler to the front of the
   * hook chain so it runs before other modules (notably Monk's Active Tiles)
   * that also react to item drops. Foundry runs `dropCanvasData` handlers in
   * registration order and a handler can only pre-empt those AFTER it, so a
   * handler registered at our init time would otherwise be stuck behind
   * module-eval-time registrations. `Hooks.events` exposes the live registry
   * array (client/helpers/hooks.mjs) and `Hooks.call` snapshots it per call,
   * so reordering in place is picked up on the next drop. Best-effort: any
   * failure just leaves us in registration order.
   */
  _hoistDropHook(id) {
    try {
      const chain = Hooks.events?.["dropCanvasData"];
      if (!Array.isArray(chain)) return;
      const idx = chain.findIndex(e => e.id === id);
      if (idx > 0) chain.unshift(chain.splice(idx, 1)[0]);
    } catch (err) {
      console.warn(`${MODULE_ID} | Could not hoist dropCanvasData handler:`, err);
    }
  },

  /* -------------------------------------------- */
  /*  Drop: Canvas Drop Handler                   */
  /* -------------------------------------------- */

  /**
   * `dropCanvasData` handler. MUST stay synchronous and return `false` in the
   * same tick to actually cancel the drop: Foundry's `Hooks.call` only stops
   * the chain — and the core default — when a handler returns exactly `false`
   * (client/helpers/hooks.mjs). An `async` handler returns a Promise, which is
   * always truthy, so the cancel never registers and every downstream handler
   * still runs. Concretely, Monk's Active Tiles' own `dropCanvasData` handler
   * then fires and drops a *second*, purposeless Tile beside our pickup token
   * — the reported "two images" bug.
   *
   * So we gate synchronously (resolving the item with `fromUuidSync`, exactly
   * as the Shadowdark system does in its own drop hooks) and, once we commit
   * to handling the drop, kick off the async work detached and return `false`
   * immediately.
   */
  _onDropCanvas(canvas, data) {
    if (data.type !== "Item") return;
    if (!game.settings.get(MODULE_ID, "itemDropsEnabled")) return;
    // Item Piles makes its own piles from the same drop; two systems on one drop only fight.
    if (game.modules.get("item-piles")?.active) return;

    const item = this._resolveDroppedItemSync(data);
    if (!item) return;

    // Only tangible inventory items…
    if (!DROPPABLE_TYPES.includes(item.type)) return;
    // …and never light sources (the Shadowdark system handles those).
    if (_isLightSource(item)) return;

    // `item.actor` is null for world / compendium items. Players may only
    // drop items they own from inventory; the GM may drop from anywhere.
    const sourceActor = item.actor ?? null;
    if (!sourceActor && !game.user.isGM) return;

    // We are handling this drop. Run the async tail (quantity prompt + token
    // creation / socket relay) detached, and cancel the default + all
    // downstream handlers synchronously so no stray Tile is created.
    this._handleItemDrop(canvas, data, item, sourceActor).catch(err =>
      console.error(`${MODULE_ID} | Item drop failed:`, err),
    );
    return false;
  },

  /**
   * Resolve a canvas-drop payload to an Item *synchronously* — required
   * because the `dropCanvasData` handler must decide whether to cancel in the
   * same tick. Prefers the drag `uuid` (`fromUuidSync`, covering world and
   * actor-embedded items), then the legacy embedded-drop payload (`actorId`
   * + `data._id`). For a compendium entry not yet cached, `fromUuidSync`
   * yields the index entry — enough to read `type`; `_handleItemDrop`
   * re-resolves the full document before use.
   */
  _resolveDroppedItemSync(data) {
    if (data.uuid) {
      try {
        const doc = fromUuidSync(data.uuid);
        if (doc) return doc;
      } catch { /* fall through to the legacy embedded path */ }
    }
    if (data.actorId && data.data?._id) {
      const actor = game.actors.get(data.actorId);
      return actor?.items.get(data.data._id) ?? null;
    }
    return null;
  },

  /**
   * Async tail of a claimed item drop: prompt for a quantity when the stack
   * holds more than one, then create the pickup token (GM) or relay the
   * request to the active GM (player). Detached from `_onDropCanvas` so that
   * handler can return `false` synchronously.
   */
  async _handleItemDrop(canvas, data, item, sourceActor) {
    // The synchronous gate may have handed us a compendium *index entry*
    // rather than a full document — those have no `toObject()`. Re-resolve
    // and re-check the gates (an index entry can lack the light-source field).
    if (typeof item.toObject !== "function") {
      if (!data.uuid) return;
      item = await fromUuid(data.uuid);
      if (!item || !DROPPABLE_TYPES.includes(item.type) || _isLightSource(item)) return;
      sourceActor = item.actor ?? null;
      if (!sourceActor && !game.user.isGM) return;
    }

    // Ask the dropper how many to drop when the stack holds more than one.
    const available = Math.max(1, Math.floor(Number(item.system?.quantity ?? 1)) || 1);
    let dropQty = 1;
    if (available > 1) {
      dropQty = await this._promptDropQuantity(item.name, available);
      if (!dropQty) return; // cancelled
    }

    const dropData = {
      itemData: item.toObject(),
      sourceActorId: sourceActor?.id ?? null,
      sourceItemId: sourceActor ? item.id : null,
      dropQty,
      x: data.x,
      y: data.y,
      sceneId: canvas.scene.id,
    };

    if (game.user.isGM) {
      await this._createDroppedItemToken(dropData);
    } else {
      // Player: the GM re-reads the item off the source actor and checks OWNER
      // against the sender the SERVER identified, so a crafted request can
      // neither fabricate item data nor drop from an actor it doesn't own.
      await relayToGM(DROP_QUERY, { action: "itemDrop:create", ...dropData }, { label: L(DROP_RELAY_LABEL) });
    }
  },

  /**
   * Prompt the dropping user for how many of a stack to drop.
   * Runs on the dropper's client (before any GM relay). Returns the chosen
   * count (1..max), or 0 when cancelled.
   */
  async _promptDropQuantity(name, max) {
    const safeName = Handlebars.escapeExpression(name ?? "");
    const result = await foundry.applications.api.DialogV2.wait({
      classes: ["sde-ui", "sde-dialog"],
      window: { title: "SDE.loot.itemDrops.dropTitle" },
      content: `<div style="padding:8px;">
        <label>${L("SDE.loot.itemDrops.dropQtyPrompt", { name: `<strong>${safeName}</strong>`, max })}<br>
        <input type="number" name="qty" value="1" min="1" max="${max}" step="1" autofocus style="width:6em;margin-top:4px;"></label>
      </div>`,
      buttons: [
        { action: "ok", label: "SDE.loot.btn.drop", default: true, callback: (_e, _b, dlg) => dlg.element.querySelector('input[name="qty"]').value },
        { action: "cancel", label: "SDE.loot.btn.cancel" },
      ],
      rejectClose: false,
    }).catch(() => null);
    if (!result || result === "cancel") return 0;
    return Math.max(1, Math.min(max, Math.floor(Number(result) || 1)));
  },

  /**
   * Create a token on the canvas representing a dropped item.
   * GM-only execution (players arrive through `handleQuery`).
   *
   * Drops from one character's stack run one at a time, each re-reading the
   * stack the last one left: two quick drops of 5 from 10 arrows both read 10
   * and both wrote 5, so two piles of 5 appeared and the character kept 5.
   *
   * @param {object} data
   * @param {User} [requester]  The AUTHENTICATED user this acts for. Defaults
   *                            to the GM running it directly.
   */
  _createDroppedItemToken(data, requester = game.user) {
    const key = data?.sourceActorId && data?.sourceItemId ? `${data.sourceActorId}:${data.sourceItemId}` : null;
    if (!key) return this._dropItem(data, requester);
    this._dropQueues ??= new Map();
    const next = (this._dropQueues.get(key) ?? Promise.resolve()).catch(() => {}).then(() => this._dropItem(data, requester));
    this._dropQueues.set(key, next);
    next.finally(() => { if (this._dropQueues.get(key) === next) this._dropQueues.delete(key); }).catch(() => {});
    return next;
  },

  async _dropItem(data, requester) {
    const { sourceActorId, sourceItemId, x, y, sceneId } = data;
    let itemData = data.itemData;
    let qtyToDrop = Math.max(1, Math.floor(Number(data.dropQty)) || 1);

    // VALIDATE UNCONDITIONALLY. This used to read
    // `if (userId && userId !== game.userId) { …all of it… }`, so a payload
    // naming a GM did not merely pass the ownership check — it deleted the
    // authoritative re-read along with it, and the handler baked the payload's
    // own `itemData` into a world Actor and a Scene Token. Both are documents a
    // player cannot create, which made this the worst instance in the
    // 2026-07-29 impersonation audit. There is no "skip validation when it's
    // us" branch any more: a GM passes because they are a GM.
    const sourceActor = sourceActorId ? game.actors.get(sourceActorId) : null;
    if (sourceActor) {
      // Dropping from a sheet: re-read the item off the actor rather than
      // trusting the payload, so a crafted request can neither fabricate item
      // data nor inflate the quantity to dupe on pickup.
      const auth = authorizeActorFor(sourceActorId, requester);
      if (!auth.ok) return auth;
      const sourceItem = sourceActor.items.get(sourceItemId);
      if (!sourceItem) return { ok: false, error: L("SDE.loot.itemDrops.error.notOnCharacter") };
      if (!DROPPABLE_TYPES.includes(sourceItem.type) || _isLightSource(sourceItem)) {
        return { ok: false, error: L("SDE.loot.itemDrops.error.notDroppable") };
      }
      itemData = sourceItem.toObject();
      const available = Math.max(1, Math.floor(Number(sourceItem.system?.quantity ?? 1)) || 1);
      qtyToDrop = Math.min(qtyToDrop, available);
    } else if (!requester?.isGM) {
      // No source actor means there is nothing to re-read, so `itemData` could
      // only have come from the payload. Only a GM may drop from a compendium,
      // the world, or the Loot Generator (`dropItemData` below).
      return { ok: false, error: L("SDE.loot.itemDrops.error.gmOnlyLooseItem") };
    }
    if (!itemData) return { ok: false, error: L("SDE.loot.itemDrops.error.nothingToDrop") };

    // The pile is made first and the item taken off the character only once it
    // stands on the scene: a pile that failed used to leave the item nowhere.
    const scene = game.scenes.get(sceneId) || canvas.scene;
    const failed = { ok: false, error: L("SDE.loot.itemDrops.error.dropFailed") };
    if (!scene) return failed;

    // The dropped token carries exactly the quantity that was dropped.
    if (itemData.system) itemData.system.quantity = qtyToDrop;

    const img = itemData.img || "icons/svg/item-bag.svg";
    if (!(await this._placePile(scene, { name: itemData.name, img, x, y }, { item: itemData }))) return failed;

    // Now take it from the source actor (or lower its quantity). World/compendium
    // drops carry no source actor, so there is nothing to take from.
    if (sourceActorId) {
      const sourceItem = game.actors.get(sourceActorId)?.items.get(sourceItemId);
      if (sourceItem) {
        const qty = Math.max(1, Math.floor(Number(sourceItem.system?.quantity ?? 1)) || 1);
        if (qtyToDrop >= qty) {
          await sourceItem.delete();
        } else {
          await sourceItem.update({ "system.quantity": qty - qtyToDrop });
        }
      }
    }

    console.log(`${MODULE_ID} | Item dropped: ${itemData.name} at (${x}, ${y})`);
    return { ok: true };
  },

  /* -------------------------------------------- */
  /*  Drop: GM-initiated (coins / loot items)     */
  /* -------------------------------------------- */

  /**
   * Default drop point for GM-initiated drops: the controlled token's centre,
   * else the current view centre, else the scene centre. (A forgotten selection wins over
   * the view, which is why the drop is pinged and panned to afterwards.)
   */
  defaultDropPoint(scene) {
    const sel = canvas.tokens?.controlled?.[0];
    if (sel) return { x: sel.center?.x ?? sel.x, y: sel.center?.y ?? sel.y };
    if (canvas.stage?.pivot) return { x: canvas.stage.pivot.x, y: canvas.stage.pivot.y };
    return {
      x: (scene.dimensions?.width ?? scene.width ?? 0) / 2,
      y: (scene.dimensions?.height ?? scene.height ?? 0) / 2,
    };
  },

  /**
   * Show the GM where a pile just landed: a 0.5-size token is a few pixels on a zoomed-out map, so
   * ping the spot and, when it is off screen, pan there. Only for the scene being viewed.
   */
  async _revealDrop(scene, x, y) {
    if (canvas.scene?.id !== scene.id) return;
    try {
      canvas.ping?.({ x, y });
      if (!pointInView({ x, y }, canvas.stage?.pivot, canvas.stage?.scale?.x, canvas.app?.renderer?.screen)) {
        await canvas.animatePan?.({ x, y, duration: 400 });
      }
    } catch (err) { console.warn(`${MODULE_ID} | could not reveal the drop`, err); }
  },

  /**
   * Drop already-resolved Item data onto the canvas as a pickup-able token
   * (GM-only). Placement mirrors `dropCoins`. Used by the Loot Generator's
   * per-result "Drop on Ground" so a generated hoard can be left for the
   * party to divvy up.
   */
  async dropItemData(itemData, { sceneId = null, x = null, y = null } = {}) {
    if (!game.user.isGM) { ui.notifications?.warn(L("SDE.loot.itemDrops.notify.gmOnlyItems")); return false; }
    if (!itemData?.name) return false;
    const scene = (sceneId ? game.scenes.get(sceneId) : null) || canvas.scene || game.scenes.active;
    if (!scene) { ui.notifications?.warn(L("SDE.loot.itemDrops.notify.noSceneItems")); return false; }
    let dropX = x, dropY = y;
    if (dropX == null || dropY == null) ({ x: dropX, y: dropY } = this.defaultDropPoint(scene));
    const qty = Math.max(1, Math.floor(Number(itemData.system?.quantity ?? 1)) || 1);
    await this._createDroppedItemToken({
      itemData: foundry.utils.deepClone(itemData),
      sourceActorId: null,
      sourceItemId: null,
      dropQty: qty,
      x: dropX,
      y: dropY,
      sceneId: scene.id,
    });
    await this._revealDrop(scene, dropX, dropY);
    return true;
  },

  /**
   * Drop a pickup-able coin pile onto the canvas (GM-only). `coins` is
   * `{ gp, sp, cp }`. Placement defaults to a controlled token, else the
   * GM's current view centre, else the scene centre. Used by the Loot
   * Generator; players pick the pile up via the Token HUD.
   */
  async dropCoins(coins = {}, { sceneId = null, source = null, x = null, y = null } = {}) {
    if (!game.user.isGM) { ui.notifications?.warn(L("SDE.loot.itemDrops.notify.gmOnlyCoins")); return null; }

    const coinData = {
      gp: Math.max(0, Math.floor(Number(coins.gp) || 0)),
      sp: Math.max(0, Math.floor(Number(coins.sp) || 0)),
      cp: Math.max(0, Math.floor(Number(coins.cp) || 0)),
    };
    if (coinData.gp + coinData.sp + coinData.cp <= 0) {
      ui.notifications?.warn(L("SDE.loot.itemDrops.notify.noCoins"));
      return null;
    }

    const scene = (sceneId ? game.scenes.get(sceneId) : null) || canvas.scene || game.scenes.active;
    if (!scene) { ui.notifications?.warn(L("SDE.loot.itemDrops.notify.noSceneCoins")); return null; }

    // Placement: explicit coords → controlled token → view centre → scene centre.
    let dropX = x, dropY = y;
    if (dropX == null || dropY == null) ({ x: dropX, y: dropY } = this.defaultDropPoint(scene));

    const label = _coinLabel(coinData);
    const token = await this._placePile(scene, { name: label, img: COIN_IMG, x: dropX, y: dropY }, { coins: coinData, source });
    if (!token) return null;

    console.log(`${MODULE_ID} | Coins dropped: ${label} on ${scene.name}`);
    await this._revealDrop(scene, dropX, dropY);
    return token;
  },

  /**
   * Put a pile on the scene: a half-square token with no actor, centred on (x, y). The record is written first and
   * the token made with that id, so a pile never stands without what it holds; a token that fails takes its record
   * back out. Returns the token document, or null.
   */
  async _placePile(scene, { name, img, x, y }, record) {
    const id = foundry.utils.randomID();
    const half = (scene.grid?.size ?? 100) * 0.25;
    try {
      await replaceModuleFlag(scene, pileKey(id), record);
      const [token] = await scene.createEmbeddedDocuments("Token", [{
        _id: id,
        name,
        texture: { src: img },
        x: Math.round(x - half),
        y: Math.round(y - half),
        width: 0.5,
        height: 0.5,
        disposition: CONST.TOKEN_DISPOSITIONS.NEUTRAL,
        displayName: CONST.TOKEN_DISPLAY_MODES?.HOVER,
        // Every player owns a token with no actor: a pile that could see would light their view.
        sight: { enabled: false },
        flags: { [MODULE_ID]: { [PILE_FLAG]: true } },
      }], { keepId: true });
      // A preCreateToken veto resolves empty rather than throwing.
      if (!token) throw new Error("token creation was refused");
      return token;
    } catch (err) {
      console.error(`${MODULE_ID} | item drop: the pile could not be placed`, err);
      await scene.unsetFlag(MODULE_ID, pileKey(id)).catch(() => {});
      return null;
    }
  },

  /* -------------------------------------------- */
  /*  Pickup: TokenHUD Button                     */
  /* -------------------------------------------- */

  _onRenderTokenHUD(hud, html, _tokenData) {
    if (!game.settings.get(MODULE_ID, "itemDropsEnabled")) return;

    // Only show pickup button for pile tokens (old piles are flagged actors)
    const token = hud.object;
    if (!token?.document?.getFlag(MODULE_ID, PILE_FLAG) && !legacyPileActor(token?.actor)) return;

    const el = html instanceof jQuery ? html[0] : html;
    const col = el.querySelector(".col.right") || el.querySelector(".right");
    if (!col) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "control-icon sde-hud-btn";
    const tip = L("SDE.loot.itemDrops.pickUpTip", { name: token.document.name });
    btn.dataset.tooltip = tip;
    btn.setAttribute("aria-label", tip);
    btn.innerHTML = `<i class="fas fa-hand-holding" style="font-size:1.2em;" inert></i>`;
    btn.addEventListener("click", async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      canvas.hud.token.clear();
      await this._requestPickup(token);
    });

    col.appendChild(btn);
  },

  /** A player who clicks a pile is asked whether to pick it up; the pile never stays selected. */
  async _onControlToken(token, controlled) {
    if (!controlled || game.user.isGM || !token?.document?.getFlag(MODULE_ID, PILE_FLAG)) return;
    if (!game.settings.get(MODULE_ID, "itemDropsEnabled")) return;
    token.release();
    const name = Handlebars.escapeExpression(token.document.name ?? "");
    const yes = await foundry.applications.api.DialogV2.confirm({
      classes: ["sde-ui", "sde-dialog"],
      window: { title: "SDE.loot.itemDrops.pickUpTitle" },
      content: `<p>${L("SDE.loot.itemDrops.pickUpPrompt", { name: `<strong>${name}</strong>` })}</p>`,
      yes: { default: true },
      rejectClose: false,
    }).catch(() => false);
    if (yes) await this._requestPickup(token);
  },

  /** Ask for a pile to go to this user's character: run here for a GM, relayed to the GM for a player. */
  async _requestPickup(token) {
    const recipient = this._getRecipientActor();
    if (!recipient) {
      ui.notifications.warn(L("SDE.loot.itemDrops.notify.noCharacter"));
      return;
    }
    const request = {
      tokenId: token.id,
      actorId: legacyPileActor(token.actor)?.id ?? null,
      recipientId: recipient.id,
      sceneId: token.document.parent?.id ?? canvas.scene.id,
    };
    if (game.user.isGM) await this._handlePickup(request);
    else await relayToGM(DROP_QUERY, { action: "itemDrop:pickup", ...request }, { label: L(DROP_RELAY_LABEL) });
  },

  /**
   * Transfer the dropped item OR coin pile to the recipient and clean up.
   * GM-only execution. A pile is its token (`tokenId`); an old pile is its actor (`actorId`).
   */
  async _handlePickup(data, requester = game.user) {
    const { tokenId, actorId, recipientId, sceneId } = data;
    const gone = { ok: false, error: L("SDE.loot.itemDrops.error.pileGone") };

    const legacy = actorId ? game.actors.get(actorId) : null;
    if (actorId && !legacy) return gone;
    const pileId = actorId || tokenId;
    if (!pileId) return gone;

    // CHECK UNCONDITIONALLY. The recipient id comes off the wire, and the old
    // `if (userId && userId !== game.userId)` shape meant a payload naming a GM
    // skipped the check entirely — routing any dropped pile onto any actor,
    // including an NPC, to deny it to the party. A GM passes on being a GM.
    const auth = authorizeActorFor(recipientId, requester);
    if (!auth.ok) return auth;
    const recipient = auth.actor;

    // Concurrency guard: two players clicking pickup emit two sockets, both
    // processed on this one active-GM client. Without a lock both would read
    // the pile before either deletes it and double-credit. An in-memory
    // in-flight set on the single processing client is sufficient mutual
    // exclusion (JS is single-threaded; the set is claimed synchronously
    // before any await).
    this._pickupInFlight ??= new Set();
    if (this._pickupInFlight.has(pileId)) return { ok: false, error: L("SDE.loot.itemDrops.error.pickupInFlight") };
    this._pickupInFlight.add(pileId);
    try {
      return (await this._doPickup({ pileId, legacy, tokenId, sceneId }, recipient, requester)) ?? { ok: true };
    } finally {
      this._pickupInFlight.delete(pileId);
    }
  },

  /** Inner pickup body, run under the in-flight lock in `_handlePickup`. */
  async _doPickup({ pileId, legacy, tokenId, sceneId }, recipient, requester = game.user) {
    const key = pileKey(pileId);
    // A pile's record sits on its own scene; an old pile's on whichever scene it was dropped on.
    const recordScene = legacy ? game.scenes.find((s) => s.getFlag(MODULE_ID, key)) : game.scenes.get(sceneId);
    // A pile pays only while its own token stands: a record alone (an old pile's, a vetoed drop's) is not a pile.
    const pileToken = legacy ? null : recordScene?.tokens.get(tokenId);
    if (!legacy && !(pileToken && !pileToken.actorId && pileToken.getFlag?.(MODULE_ID, PILE_FLAG))) {
      return { ok: false, error: L("SDE.loot.itemDrops.error.pileGone") };
    }
    // An old pile dropped before the scene record existed: only a GM is trusted with what the pile's own flags say.
    const held = recordScene?.getFlag(MODULE_ID, key) ?? (legacy && requester?.isGM
      ? { coins: legacy.getFlag(MODULE_ID, "droppedCoinData"), item: legacy.getFlag(MODULE_ID, "droppedItemData") }
      : null);
    if (!held) return { ok: false, error: L(legacy ? "SDE.loot.itemDrops.error.gmPickup" : "SDE.loot.itemDrops.error.pileGone") };
    const coinData = held.coins, itemData = held.item;
    if (!coinData && !itemData) return;

    let cardImg, cardLabel, recapEntry;

    if (coinData) {
      // Coins go into the recipient's purse. Only Player actors have one.
      if (!recipient.system?.coins) {
        ui.notifications.warn(L("SDE.loot.itemDrops.notify.cantCarryCoins", { name: recipient.name }));
        return;
      }
      const next = addToPurse(recipient.system.coins, coinData);
      await recipient.update({
        "system.coins.gp": next.gp,
        "system.coins.sp": next.sp,
        "system.coins.cp": next.cp,
      });
      cardLabel = _coinLabel(coinData);
      cardImg = legacy?.img || COIN_IMG;
      recapEntry = {
        type: "currency", player: recipient.name, detail: cardLabel,
        source: (legacy ? legacy.getFlag(MODULE_ID, "droppedSource") : held.source) ?? L("SDE.loot.itemDrops.recapSource"),
        coins: { gp: coinData.gp ?? 0, sp: coinData.sp ?? 0, cp: coinData.cp ?? 0 },
      };
    } else {
      // Auto-stack onto matching items the recipient already carries (same
      // name + type), but RESPECT Max per Slot (system.slots.per_slot): a
      // single stack never exceeds per_slot (mirrors the SD sheet's +/-
      // stepper, which won't increment past per_slot). Top off existing
      // partial stacks first, then spill the overflow into new stacks — so
      // a drop of 5 rations (per_slot 3) becomes 3/3 + 2/3, never 5/3.
      const dropQty = Math.max(1, Math.floor(Number(itemData.system?.quantity ?? 1)) || 1);
      const perSlot = Math.max(1, Math.floor(Number(itemData.system?.slots?.per_slot ?? 1)) || 1);
      let remaining = dropQty;

      // 1) Fill existing matching stacks that still have room.
      const partials = recipient.items.filter(i =>
        i.type === itemData.type &&
        i.name === itemData.name &&
        Number.isFinite(Number(i.system?.quantity)) &&
        (Math.floor(Number(i.system?.quantity ?? 0)) || 0) < perSlot,
      );
      for (const stack of partials) {
        if (remaining <= 0) break;
        const cur = Math.max(0, Math.floor(Number(stack.system?.quantity ?? 0)) || 0);
        const add = Math.min(perSlot - cur, remaining);
        if (add <= 0) continue;
        await stack.update({ "system.quantity": cur + add });
        remaining -= add;
      }

      // 2) Spill any overflow into fresh stacks, each capped at per_slot.
      while (remaining > 0) {
        const chunk = Math.min(perSlot, remaining);
        const data = foundry.utils.deepClone(itemData);
        data.system = data.system ?? {};
        data.system.quantity = chunk;
        delete data._id;
        await Item.create(data, { parent: recipient });
        remaining -= chunk;
      }

      const qtyLabel = dropQty > 1 ? `${dropQty} × ` : "";
      cardLabel = `${qtyLabel}${itemData.name}`;
      cardImg = itemData.img || "icons/svg/item-bag.svg";
      recapEntry = {
        type: "item", player: recipient.name, detail: itemData.name,
        source: L("SDE.loot.itemDrops.recapSource"), img: itemData.img, qty: dropQty,
      };
    }

    // Remove the pile: only a token that is this pile, never one the request merely names.
    const legacyToken = legacy ? (game.scenes.get(sceneId) || canvas.scene)?.tokens.get(tokenId) : null;
    const token = pileToken ?? (legacyToken?.actorId === legacy?.id ? legacyToken : null);
    await token?.delete();
    await legacy?.delete();
    await recordScene?.unsetFlag(MODULE_ID, key);

    // Notify + chat card
    ui.notifications.info(L("SDE.loot.itemDrops.notify.pickedUp", { name: recipient.name, label: cardLabel }));
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: recipient }),
      content: compactCard({
        img: cardImg,
        html: `${L("SDE.loot.itemDrops.pickedUpCard", { name: `<strong>${esc(recipient.name)}</strong>` })} <strong>${esc(cardLabel)}</strong>`,
      }),
    });

    // Log to the session recap (no-op when no session is active)
    await SessionRecap.logLoot(recapEntry);

    console.log(`${MODULE_ID} | ${recipient.name} picked up ${cardLabel}`);
  },

  /**
   * Get the current user's character (for item pickup).
   */
  _getRecipientActor() {
    // Use the user's assigned character
    if (game.user.character) return game.user.character;
    // Fallback: first owned Player character
    return game.actors.find(a => a.type === "Player" && a.isOwner);
  },
};
