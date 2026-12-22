/**
 * Shadowdark Enhancer — ApplicationV2 base for the Boat actor sheet.
 *
 * Models the vehicle as a party-like container (mirroring shadowdark-extras'
 * PartySheetSD, but as a real ApplicationV2 sub-type): tabbed Overview /
 * Occupants / Inventory / Weapons / Description, droppable occupant actors with
 * NPC-style stat cards, a Place Tokens button, and embedded-item inventory with a
 * gear slot tally.
 *
 * Currently only `BoatSheet` extends this — the Mount (`mount-sheet.mjs`) is its
 * own ApplicationV2 sheet over the NPC data model; it shares this file's
 * header-button helper and the `sde-vehicle-sheet` chrome. The one subclass
 * supplies its own template (whose Overview renders the vessel's stats + helper
 * rolls) and extends `_prepareContext` with type-specific data.
 */

import { mountRefusal, NEW_SIEGE_FLAG } from "./ship-rules.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

/**
 * Surface the actor header buttons (Prototype Token, Configure Sheet) inline in
 * the window header, like the system's own sheets show. ApplicationV2 otherwise
 * tucks these into the ⋮ dropdown; we render them as extra `.header-control`
 * buttons wired to the same `data-action`s the dropdown uses (the AppV2 action
 * delegation handles the click). Idempotent — guarded against re-injection on
 * re-render.
 * @param {HTMLElement} element  the sheet's root element
 */
export function injectActorHeaderButtons(element) {
  const header = element?.querySelector(".window-header");
  if (!header || header.querySelector(".sde-veh-hdrbtn")) return;
  const anchor = header.querySelector("[data-action='toggleControls']")
    ?? header.querySelector("[data-action='close']");
  const make = (action, icon, label) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "header-control sde-veh-hdrbtn";
    b.dataset.action = action;
    const i = document.createElement("i");
    i.className = `fa-solid ${icon}`;
    const span = document.createElement("span");
    span.textContent = label;
    b.append(i, span);
    b.setAttribute("aria-label", label);
    return b;
  };
  for (const b of [
    make("configureSheet", "fa-gear", game.i18n.localize("SDE.boat.header.sheet")),
    make("configurePrototypeToken", "fa-circle-user", game.i18n.localize("SDE.boat.header.prototypeToken")),
  ]) header.insertBefore(b, anchor);
}

export class VehicleSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["shadowdark-enhancer", "sde-vehicle-sheet"],
    position: { width: 560, height: 640 },
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
    actions: {
      changeTab: VehicleSheet.prototype._onChangeTab,
      placeTokens: VehicleSheet.prototype._onPlaceTokens,
      openOccupant: VehicleSheet.prototype._onOpenOccupant,
      removeOccupant: VehicleSheet.prototype._onRemoveOccupant,
      openItem: VehicleSheet.prototype._onOpenItem,
      deleteItem: VehicleSheet.prototype._onDeleteItem,
    },
  };

  /** Active tab id; preserved across re-renders. */
  _activeTab = "overview";

  /** i18n key of the occupant label, e.g. "Passengers & Crew". Override. */
  get occupantLabel() { return "SDE.vehicle.occupants"; }

  // ── Context ────────────────────────────────────────────────────────────────

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const sys = this.document.system;
    context.system = sys;
    context.derived = sys.derived ?? {};
    context.editable = this.isEditable;
    context.occupantLabel = game.i18n.localize(this.occupantLabel);

    context.tab = {
      overview: this._activeTab === "overview",
      occupants: this._activeTab === "occupants",
      inventory: this._activeTab === "inventory",
      weapons: this._activeTab === "weapons",
      description: this._activeTab === "description",
    };

    context.occupants = await this._prepareOccupants();
    context.occupantCount = context.occupants.length;

    // Siege weapons (classified by flag, NOT item type — so an ordinary sword in
    // the hold doesn't masquerade as a mounted weapon) live on their own tab.
    context.weapons = this.document.items
      .filter((i) => this._isSiegeWeapon(i))
      .map((i) => ({
        id: i.id, name: i.name, img: i.img,
        damage: i.getFlag("shadowdark-enhancer", "siegeDamage")
          || i.system?.damage?.oneHanded || i.system?.damage?.twoHanded || "",
        slots: this._slotsForItem(i),
      }));
    context.weaponCount = context.weapons.length;

    const inv = this._prepareInventory();
    context.items = inv.items;
    context.slotsUsed = inv.slotsUsed;
    // Default slot tally; subclasses refine (mount adds rider slots + max, etc.)
    context.slotInfo = { used: inv.slotsUsed, max: null };

    context.enrichedNotes = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
      sys.notes ?? "", { secrets: this.document.isOwner, relativeTo: this.document }
    );
    return context;
  }

  /** Resolve occupant UUIDs into stat-card data. */
  async _prepareOccupants() {
    const uuids = this.document.system.occupants ?? [];
    const roles = this.document.system.roles ?? [];
    const roleFor = (u) => roles.find((r) => r.uuid === u)?.role || "";
    const cards = [];
    for (const uuid of uuids) {
      const role = roleFor(uuid);
      let actor = null;
      try { actor = await fromUuid(uuid); } catch { /* unresolved */ }
      if (!actor) { cards.push({ uuid, broken: true, name: game.i18n.localize("SDE.vehicle.missingActor") }); continue; }
      const s = actor.system ?? {};
      const ab = s.abilities ?? {};
      const fmt = (k) => {
        const n = ab[k]?.mod ?? ab[k]?.value ?? 0;
        return (n >= 0 ? "+" : "") + n;
      };
      cards.push({
        uuid,
        id: actor.id,
        name: actor.name,
        img: actor.img,
        role,
        isCaptain: role === "captain",
        isGunner: role === "gunner",
        isCrew: role === "crew",
        isNPC: actor.type === "NPC",
        subtitle: actor.items?.find?.((i) => i.type === "Class")?.name ?? actor.type,
        hp: { value: s.attributes?.hp?.value ?? 0, max: s.attributes?.hp?.max ?? 0 },
        ac: s.attributes?.ac?.value ?? 0,
        level: s.level?.value ?? null,
        abilities: {
          str: fmt("str"), dex: fmt("dex"), con: fmt("con"),
          int: fmt("int"), wis: fmt("wis"), cha: fmt("cha"),
        },
      });
    }
    return cards;
  }

  /** True when an item is a mounted siege weapon (flagged, not merely type Weapon). */
  _isSiegeWeapon(item) {
    if (item?.type !== "Weapon") return false;
    return item.getFlag?.("shadowdark-enhancer", "siegeWeapon") === true
      || !!item.getFlag?.("shadowdark-enhancer", "siegeDamage");
  }

  /** Embedded cargo items (siege weapons live on the Weapons tab) + a slot tally. */
  _prepareInventory() {
    const items = this.document.items
      .filter((i) => !this._isSiegeWeapon(i))
      .map((i) => ({
        id: i.id,
        name: i.name,
        img: i.img,
        type: i.type,
        quantity: i.system?.quantity ?? 1,
        slots: this._slotsForItem(i),
      }));
    const slotsUsed = items.reduce((sum, i) => sum + i.slots, 0);
    return { items, slotsUsed };
  }

  _slotsForItem(item) {
    const sl = item.system?.slots;
    if (!sl) return 0;
    const per = sl.per_slot || 1;
    const used = sl.slots_used ?? 1;
    const qty = item.system?.quantity ?? 1;
    return Math.ceil(qty / per) * used;
  }

  // ── Render: drag-drop wiring ────────────────────────────────────────────────

  _onRender(context, options) {
    super._onRender?.(context, options);
    if (!this.isEditable) return;
    const root = this.element;

    const occZone = root.querySelector('[data-drop="occupant"]');
    if (occZone) {
      occZone.addEventListener("dragover", (e) => { e.preventDefault(); occZone.classList.add("sde-drag-over"); });
      occZone.addEventListener("dragleave", () => occZone.classList.remove("sde-drag-over"));
      // stopPropagation: ActorSheetV2's own root drop handler would handle the same drop a second time.
      occZone.addEventListener("drop", (e) => { e.stopPropagation(); occZone.classList.remove("sde-drag-over"); this._onDropActor(e); });
    }

    // Item drops: the Cargo zone loads gear; the Weapons zone mounts siege weapons
    // (the destination is passed so the handler can classify/gate).
    for (const sel of ['[data-drop="inventory"]', '[data-drop="weapon"]']) {
      const zone = root.querySelector(sel);
      if (!zone) continue;
      const kind = zone.dataset.drop; // "inventory" | "weapon"
      zone.addEventListener("dragover", (e) => { e.preventDefault(); zone.classList.add("sde-drag-over"); });
      zone.addEventListener("dragleave", () => zone.classList.remove("sde-drag-over"));
      zone.addEventListener("drop", (e) => { e.stopPropagation(); zone.classList.remove("sde-drag-over"); this._onDropItem(e, kind); });
    }

    // Crew role dropdowns (Passengers tab) — plain <select>s, no form name, so a
    // change writes the role map directly.
    for (const sel of root.querySelectorAll("select[data-role]")) {
      sel.addEventListener("change", () => this._onSetRole(sel.dataset.uuid, sel.value));
    }
  }

  /**
   * Assign (or clear) a crew role for an occupant; roles are an [{uuid,role}] list.
   * A boat has a single captain, so assigning Captain demotes any previous one.
   * Gunners are unrestricted (a vessel can crew more than one weapon).
   */
  async _onSetRole(uuid, role) {
    if (!uuid) return;
    const roles = (this.document.system.roles ?? []).filter((r) =>
      r.uuid !== uuid && !(role === "captain" && r.role === "captain"));
    if (role) roles.push({ uuid, role });
    await this.document.update({ "system.roles": roles });
  }

  _getDragData(event) {
    try {
      return foundry.applications.ux.TextEditor.implementation.getDragEventData(event);
    } catch {
      try { return JSON.parse(event.dataTransfer.getData("text/plain")); } catch { return null; }
    }
  }

  async _onDropActor(event) {
    event.preventDefault();
    const data = this._getDragData(event);
    if (!data || data.type !== "Actor") return;
    const actor = await fromUuid(data.uuid).catch(() => null);
    if (!actor) return;
    if (!["Player", "NPC"].includes(actor.type)) {
      ui.notifications?.warn(game.i18n.localize("SDE.vehicle.notify.onlyActorsBoard"));
      return;
    }
    const uuid = actor.uuid;
    const current = this.document.system.occupants ?? [];
    if (current.includes(uuid)) return;
    await this.document.update({ "system.occupants": [...current, uuid] });
  }

  async _onDropItem(event, zone = "inventory") {
    event.preventDefault();
    const data = this._getDragData(event);
    if (!data || data.type !== "Item") return;
    const item = await fromUuid(data.uuid).catch(() => null);
    if (!item) return;
    // Skip dropping an item already owned by this vehicle (a reorder, not an add).
    if (item.parent?.id === this.document.id) return;
    // An imported siege weapon dropped in the hold is still a mount, with the same limits.
    if (this._isSiegeWeapon(item)) zone = "weapon";

    if (zone === "weapon") {
      if (item.type !== "Weapon") {
        ui.notifications?.warn(game.i18n.format(this.occupantLabel === "SDE.vehicle.occupants"
          ? "SDE.vehicle.notify.onlyWeaponsInventory" : "SDE.vehicle.notify.onlyWeaponsCargo", { item: item.name }));
        return;
      }
      // PGWR p.118: the Weapons property, up to two siege weapons, trebuchets on galleons only.
      const sys = this.document.system;
      const refusal = mountRefusal({
        weapons: sys.properties?.weapons,
        mounted: this.document.items.filter((i) => this._isSiegeWeapon(i)).length,
        boatType: sys.boatType,
        itemName: item.name,
      });
      if (refusal) {
        ui.notifications?.warn(game.i18n.format(refusal, { name: this.document.name, item: item.name, type: sys.boatType || this.document.name }));
        return;
      }
      // Stamp the siege flag so it's classified onto the Weapons tab (home-brew
      // weapons too); it comes out of the hold dismantled and empty (PGWR p.119).
      const obj = item.toObject();
      obj.flags ??= {};
      obj.flags["shadowdark-enhancer"] = { ...(obj.flags["shadowdark-enhancer"] ?? {}), siegeWeapon: true, siege: { ...NEW_SIEGE_FLAG } };
      await this.document.createEmbeddedDocuments("Item", [obj]);
      return;
    }
    await this.document.createEmbeddedDocuments("Item", [item.toObject()]);
  }

  // ── Actions ─────────────────────────────────────────────────────────────────

  _onChangeTab(event, target) {
    const tab = target.dataset.tab;
    if (!tab) return;
    this._activeTab = tab;
    const root = this.element;
    root.querySelectorAll("[data-tab-content]").forEach((el) =>
      el.classList.toggle("active", el.dataset.tabContent === tab));
    root.querySelectorAll("[data-tab]").forEach((el) =>
      el.classList.toggle("active", el.dataset.tab === tab));
  }

  async _onOpenOccupant(event, target) {
    const uuid = target.closest("[data-uuid]")?.dataset.uuid;
    const actor = uuid ? await fromUuid(uuid).catch(() => null) : null;
    actor?.sheet?.render(true);
  }

  async _onRemoveOccupant(event, target) {
    const uuid = target.closest("[data-uuid]")?.dataset.uuid;
    if (!uuid) return;
    const next = (this.document.system.occupants ?? []).filter((u) => u !== uuid);
    // Drop any crew role that referenced the removed occupant.
    const roles = (this.document.system.roles ?? []).filter((r) => r.uuid !== uuid);
    await this.document.update({ "system.occupants": next, "system.roles": roles });
  }

  async _onOpenItem(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    this.document.items.get(id)?.sheet?.render(true);
  }

  async _onDeleteItem(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    if (id) await this.document.deleteEmbeddedDocuments("Item", [id]);
  }

  /** Where the nth occupant stands on the vehicle's token, or null for beside it. */
  _deckSpot() { return null; }

  /** Place tokens for every occupant that isn't already on the canvas. */
  async _onPlaceTokens() {
    const scene = canvas?.scene;
    if (!scene) { ui.notifications?.warn(game.i18n.localize("SDE.vehicle.notify.noScene")); return; }

    const uuids = this.document.system.occupants ?? [];
    const actors = (await Promise.all(uuids.map((u) => fromUuid(u).catch(() => null)))).filter(Boolean);
    if (!actors.length) {
      ui.notifications?.warn(game.i18n.format("SDE.vehicle.notify.noneToPlace",
        { occupants: game.i18n.localize(this.occupantLabel).toLowerCase() }));
      return;
    }

    const gs = scene.grid?.size ?? 100;
    const base = this.document.getActiveTokens?.()[0];
    let ox, oy;
    if (base) { ox = base.x + gs; oy = base.y; }
    else {
      const c = canvas.stage?.pivot ?? { x: scene.width / 2, y: scene.height / 2 };
      ox = c.x; oy = c.y;
    }

    const spotOf = (n) => (base && this._deckSpot(base.document, n, gs)) ?? { x: Math.round(ox + (n % 4) * gs), y: Math.round(oy + Math.floor(n / 4) * gs) };
    const toCreate = [];
    let col = 0;
    for (const actor of actors) {
      if (actor.getActiveTokens?.().length) continue; // already on canvas
      const td = await actor.getTokenDocument(spotOf(col));
      toCreate.push(td.toObject());
      col++;
    }
    if (!toCreate.length) { ui.notifications?.info(game.i18n.localize("SDE.vehicle.notify.allPlaced")); return; }
    await scene.createEmbeddedDocuments("Token", toCreate);
    ui.notifications?.info(game.i18n.format("SDE.vehicle.notify.placed", { count: toCreate.length }));
  }
}
