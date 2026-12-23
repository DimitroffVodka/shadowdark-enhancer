/**
 * Shadowdark Enhancer — Movement Tracker
 *
 * Faithful port of vagabond-crawler/scripts/crawl-strip/movement-tracker.mjs adapted for
 * Shadowdark's data model.
 *
 * Crawl mode: hard-blocks movement beyond crawl budget (when enforcement on).
 * Combat mode: budget = combat speed; ruler turns red when over.
 *              Floors at 0 (no Rush mechanic in Shadowdark).
 *
 * Adaptations from Vagabond:
 *   - No per-actor speed: budget is module-setting-driven (combatMovementDefault / oocMovementBudget).
 *   - No Rush, no overloaded check, no terrain difficulty regions.
 *   - No fly/swim/climb effective-mode resolution.
 *   - Actor types are "Player" and "NPC" (capitalized).
 *   - CrawlState.members is [actorId, ...] (array of strings), NOT objects.
 *     Membership is world-scoped, so a token counts as a crawl member when its
 *     `actorId` is in the roster — resolved per-scene, not by a stored tokenId.
 *   - CrawlState mode flags: `CrawlState.mode === "combat"` replaces Vagabond's `paused`.
 *   - moveRemaining is stored on the TOKEN (not actor) — the per-scene token
 *     carries the flag; membership identity is the actor.
 *
 * TokenRulerWaypoint (what _getSegmentStyle receives) is NOT the same
 * object as the TokenMeasuredMovementWaypoint passed to refresh().
 * Foundry creates new DeepReadonly<TokenRulerWaypoint> objects internally
 * with `previous` (linked list), `stage` ("passed"|"pending"|"planned"),
 * and `cost` carried over from the original waypoint.
 *
 * We compute cumulative cost by walking the `previous` chain, counting
 * only "pending" waypoints (passed costs are already deducted from the
 * token's moveRemaining flag).
 */

import { MODULE_ID }  from "../shared/module-id.mjs";
import { CrawlState, isActiveGM } from "./crawl-state.mjs";
import { hasOocRoll } from "./crawl-state-core.mjs";
import { crawlFree, freeMovement } from "./crawl-free.mjs";
import { CrawlStrip } from "./crawl-strip.mjs";
import { ICONS }      from "../shared/icons.mjs";
import { segmentFeet } from "./movement-calc.mjs";
import { shouldBlockMovement } from "./movement-lock-core.mjs";
import { relayToGM, authorizeActorFor, refuseQuery, registerQuery } from "../shared/gm-relay.mjs";
import { isCarryMovement } from "../mounted/mounted-core.mjs";
import { isBattleScale } from "../actors/ship-tokens-core.mjs";
import { shipIdOf } from "../actors/ship-tokens.mjs";
import { replaceModuleFlag } from "../shared/module-flags.mjs";

// The tracker's own token writes (budget, turn anchor, rollback) stay out of the
// token undo history: core records a client's own updates unless they are isUndo
// (Scene#_preUpdateDescendantDocuments). Ctrl+Z then finds the move itself.
const UNRECORDED = { isUndo: true };

const BOAT = `${MODULE_ID}.boat`;

/** Feet of the straight segment a token update moves (terrain deferred: multiplier 1). */
function updateFeet(doc, changes) {
  const scene = doc.parent;
  // Foundry v14 interpolates doc.x/doc.y mid-animation — use _source for the data-model coords.
  const oldX = doc._source?.x ?? doc.x;
  const oldY = doc._source?.y ?? doc.y;
  return segmentFeet({
    oldX, oldY, newX: changes.x ?? oldX, newY: changes.y ?? oldY,
    gridSize: scene?.grid?.size ?? 100, gridDistance: scene?.grid?.distance ?? 5, diagonals: scene?.grid?.diagonals,
  });
}

/** The "Free movement crawl" setting applies now: no budget, ruler colours or lock out of combat. */
const freeCrawl = () => crawlFree(CrawlState.mode);
/** No feet are tracked now: a free movement crawl, or combat with "Free movement combat" on. The lock is separate. */
const freeMove = () => freeMovement(CrawlState.mode);

// ── Shared speed helpers ────────────────────────────────────────────────────

/**
 * Maps the Shadowdark NPC move enum (`actor.system.move`) to feet per turn.
 * Values from `shadowdark.config.NPC_MOVES`: none / close / near / doubleNear /
 * tripleNear / far / special.
 *
 *   close       → 5 ft  (Shadowdark "Close")
 *   doubleClose → 10 ft (system 4.1.0+)
 *   near        → 30 ft (one move)
 *   doubleNear  → 60 ft
 *   tripleNear  → 90 ft
 *   far         → 120 ft ("very long distance per turn")
 *   special     → null  (no fixed feet; caller falls back to combat default)
 *   none        → 0 ft  (immobile)
 *
 * Returns null when the value isn't recognized so callers can fall back.
 */
function _npcMoveToFt(moveValue) {
  if (typeof moveValue !== "string") return null;
  switch (moveValue) {
    case "none":       return 0;
    case "close":      return 5;
    case "doubleClose": return 10;   // system 4.1.0+
    case "near":       return 30;
    case "doubleNear": return 60;
    case "tripleNear": return 90;
    case "far":        return 120;
    case "special":    return null;
  }
  return null;
}

/**
 * Visual movement budget for a token.
 *
 * Combat:
 *   - PC tokens (actor.type === "Player"): `combatMovementDefault` setting (30 ft)
 *   - NPC tokens: parse `actor.system.move` enum to feet; fall back to the
 *     combat default for `special` / unknown / missing values.
 * Crawl:
 *   - All tokens: `oocMovementBudget` setting (90 ft). Crawl pace is
 *     overland; NPCs in the crawl roster (rare) keep pace with the party.
 */
function _getBaseSpeed(actor, _tokenDoc = null) {
  if (!actor) return 0;
  const inCombat = CrawlState.mode === "combat";

  if (!inCombat) {
    return game.settings.get(MODULE_ID, "oocMovementBudget");
  }

  // Combat — NPCs use their per-statblock move (a mount's or a warband's too: the NPC model)
  if (actor.system?.isNPC) {
    const ft = _npcMoveToFt(actor.system?.move);
    if (typeof ft === "number") return ft;
    // Special / unknown / missing → combat default
  }

  return game.settings.get(MODULE_ID, "combatMovementDefault");
}

// Terrain difficulty support deferred — always 1× until Shadowdark gets a
// region-based terrain system worth integrating with.

// ── SDE TokenRuler subclass ─────────────────────────────────────────────────

class SDETokenRuler extends foundry.canvas.placeables.tokens.TokenRuler {

  // ── Helpers ──────────────────────────────────────────────────────────────

  get _moveRemaining() {
    const doc = this.token?.document;
    const actor = this.token?.actor;
    if (!doc || !actor) return Infinity;
    const stored = doc.getFlag(MODULE_ID, "moveRemaining");
    return (typeof stored === "number") ? stored : _getBaseSpeed(actor, doc);
  }

  get _isTracked() {
    if (!CrawlState.isActive || freeMove()) return false;
    const doc = this.token?.document;
    if (!doc) return false;
    return CrawlState.members.includes(doc.actorId);
  }

  /**
   * Walk the waypoint's `previous` linked list and sum costs of pending
   * waypoints only.  Passed waypoints have already been deducted from the
   * token's moveRemaining flag, so including them would double-count.
   */
  _cumulativeAt(waypoint) {
    let total = 0;
    let wp = waypoint;
    while (wp) {
      if (wp.stage === "passed") break;   // stop at committed waypoints
      total += (wp.cost ?? 0);
      wp = wp.previous ?? null;
    }
    return total;
  }

  _colorForFt(ft) {
    const r = this._remaining;
    return ft <= r ? 0x00cc00 : 0xcc2200;  // green: within budget, red: over
  }

  _clearHighlight() {
    const layerName = `TokenRuler.${this.token.id}`;
    canvas.interface.grid.clearHighlightLayer(layerName);
  }

  clear() {
    this._clearHighlight();
    super.clear();
  }

  // ── refresh ────────────────────────────────────────────────────────────

  /**
   * Core calls the style hooks below once per segment, waypoint, label and grid square on EVERY refresh (each drag
   * step and each animation frame), and freeCrawl() walks every party roster and scene token. Reading the tracking
   * state there made this ruler 9-15x slower than core's and dropped FPS while dragging; read it once per refresh,
   * on the first style call, so a refresh with no path to style (history cleared) reads nothing.
   */
  _snapshot = null;
  _snap() {
    if (!this._snapshot) {
      const tracked = this._isTracked;
      this._snapshot = { tracked, remaining: tracked ? this._moveRemaining : Infinity };
    }
    return this._snapshot;
  }
  get _tracked()   { return this._snap().tracked; }
  get _remaining() { return this._snap().remaining; }
  refresh(args) {
    this._snapshot = null;
    super.refresh(args);
  }

  // ── Style overrides ────────────────────────────────────────────────────

  _getSegmentStyle(waypoint) {
    const base = super._getSegmentStyle(waypoint);
    if (!this._tracked) return base;
    base.color = this._colorForFt(this._cumulativeAt(waypoint));
    return base;
  }

  _getWaypointStyle(waypoint) {
    const base = super._getWaypointStyle(waypoint);
    if (!this._tracked) return base;
    base.color = this._colorForFt(this._cumulativeAt(waypoint));
    return base;
  }

  _getGridHighlightStyle(waypoint, offset) {
    const base = super._getGridHighlightStyle(waypoint, offset);
    if (!this._tracked) return base;
    if (this._cumulativeAt(waypoint) > this._remaining) {
      base.color = 0xcc2200;
      base.alpha = Math.min(1, (base.alpha ?? 0.25) * 1.5);
    }
    return base;
  }

  _getWaypointLabelContext(waypoint, state) {
    const base = super._getWaypointLabelContext(waypoint, state);
    if (!this._tracked || !base) return base;
    const after = this._remaining - this._cumulativeAt(waypoint);
    const tag   = game.i18n.format(after < 0 ? "SDE.crawlStrip.movement.over" : "SDE.crawlStrip.movement.left", { n: after });
    base.label  = base.label ? `${base.label} (${tag})` : tag;
    return base;
  }
}

// ── MovementTracker ─────────────────────────────────────────────────────────

/**
 * The authenticated player→GM channel for rollbacks, namespaced per Foundry's
 * convention (downtime-session.mjs:89).
 */
export const MOVEMENT_QUERY = `${MODULE_ID}.movement`;

export const MovementTracker = {

  _turnStartPos: {},   // tokenId → {x, y} snapshotted at turn/round start
  _pendingDeduct: {},  // tokenId → distance feet awaiting deduction
  _clearTimers:   {},  // tokenId → setTimeout handle for ruler clear
  _lockWarnedAt:  {},  // tokenId → last out-of-turn-lock warning timestamp (debounce)

  /** Snapshot a token's current position as the rollback target. */
  snapshotPosition(tokenId) {
    const token = canvas.tokens?.get(tokenId);
    if (token) this._turnStartPos[tokenId] = { x: token.document._source.x, y: token.document._source.y };
  },

  init() {
    CONFIG.Token.rulerClass = SDETokenRuler;
    console.log(`${MODULE_ID} | Registered SDETokenRuler`);

    // CONFIG.Token.rulerClass only affects newly created tokens.
    // Swap ruler instances on all tokens already on canvas.
    this._installRulers();
    Hooks.on("canvasReady", () => this._installRulers());

    Hooks.on("preUpdateToken", (doc, changes, opts, userId) => {
      return this._onPreUpdateToken(doc, changes, opts, userId);
    });

    Hooks.on("updateToken", (doc, changes, opts, userId) => {
      if (opts?.[MODULE_ID]?.rollback) return;
      if (changes.x !== undefined || changes.y !== undefined) {
        // Deduct movement after the move has successfully committed. This hook
        // fires on EVERY connected client, but the flag write must happen on
        // exactly one — the user who moved the token (they hold update
        // permission on it). Letting other clients write both risks a
        // permission-denied rejection and double deduction.
        if (CrawlState.isActive && userId === game.userId) {
          const actor    = doc.actor;
          const isMember = CrawlState.members.includes(doc.actorId);
          const inCombat = CrawlState.mode === "combat";
          // In combat we also track tokens that aren't crawl members
          // (combatants get added to the combat tracker, not the crawl roster).
          const tracked  = (isMember || inCombat) && !freeMove();
          if (actor && tracked) {
            const distanceFt = this._pendingDeduct[doc.id] ?? 0;
            delete this._pendingDeduct[doc.id];
            if (distanceFt !== 0) {
              const stored = doc.getFlag(MODULE_ID, "moveRemaining");
              const full = Math.round(_getBaseSpeed(actor, doc) / 5) * 5;
              const moveRemaining = (typeof stored === "number") ? stored : full;
              // No floor at 0 — when the user disables enforcement (combat is
              // off by default), we WANT to record overflow as a negative so
              // the GM can see how far past the soft cap a token moved.
              // A refund (an undone move, negative) never gives back more than a full turn.
              const spent = Math.round((moveRemaining - distanceFt) / 5) * 5;
              const newRemaining = distanceFt < 0 ? Math.min(spent, full) : spent;
              // No queueRender here: the strip's own updateToken hook redraws the card for this flag write,
              // and a second render a microtask later doubled the strip rebuild as the token starts to move.
              replaceModuleFlag(doc, "moveRemaining", newRemaining, {}, UNRECORDED)
                .catch(err => console.warn(`${MODULE_ID} | movement deduction failed`, err));
            }
          }
        }

        // Delay ruler clear to after #continueMovement finishes all segments
        const tokenId = doc.id;
        clearTimeout(this._clearTimers[tokenId]);
        this._clearTimers[tokenId] = setTimeout(() => {
          delete this._clearTimers[tokenId];
          const token = canvas.tokens?.get(tokenId);
          token?.ruler?.clear();
          const highlight = canvas.interface.grid.highlight.children
            ?.find(c => c.name === `TokenRuler.${tokenId}`);
          if (highlight) highlight.visible = false;
        }, 100);
      }
    });

    Hooks.on("renderTokenHUD", (hud, html, _data) => {
      if (!CrawlState.isActive) return;
      const token = hud.object;
      if (!token?.isOwner) return;
      const tokenDoc = token.document;
      const inCombat = CrawlState.mode === "combat";
      const isMember = CrawlState.members.includes(tokenDoc.actorId);
      // Show rollback HUD button for crawl members in crawl mode, and for any
      // owned combatant in combat mode.
      if (!isMember && !inCombat) return;

      const root = html instanceof HTMLElement ? html : html?.[0];
      if (!root) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "control-icon sde-hud-btn";
      const tip = game.i18n.localize("SDE.crawlStrip.movement.rollbackTip");
      btn.dataset.tooltip = tip;
      btn.setAttribute("aria-label", tip);
      btn.innerHTML = ICONS.rollbackMove;
      btn.addEventListener("click", () => {
        hud.close();
        this.rollback(token.id);
      });
      root.querySelector(".col.left")?.appendChild(btn);
    });

    Hooks.on("controlToken", (_token, _controlled) => {
      // Clear all rulers when token selection changes — catches any stale ghost trails
      canvas.tokens?.placeables?.forEach(t => {
        if (t.ruler && !t.isMoving) t.ruler.clear();
      });
    });

    // Both combat hooks fire on EVERY connected client, and resetAll() writes
    // per-scene updateEmbeddedDocuments — so gate on the single active GM, not
    // on "is a GM", or every turn change is written once per connected GM.
    Hooks.on("combatStart", async () => {
      if (!CrawlState.isActive || !isActiveGM()) return;
      await this.resetAll();
    });

    Hooks.on("updateCombat", async (combat, changes) => {
      if (!CrawlState.isActive || !isActiveGM()) return;
      // Reset on round change OR turn change (each combatant gets fresh budget)
      if (changes.round === undefined && changes.turn === undefined) return;
      await this.resetAll();
    });

    // Players ask the GM to perform a rollback (turn-start positions are tracked
    // on the GM client). `refuseQuery` keeps the activeGM gate: two GMs serving
    // one request would both teleport the token, both refund the budget flag and
    // both post the notification, and a query does not prevent that on its own —
    // the SENDER picks the recipient and can pick every GM.
    registerQuery(MOVEMENT_QUERY, (data, { user } = {}) => MovementTracker.handleQuery(data, user));
  },

  /**
   * @param {object} data  { action, tokenId }
   * @param {User}   user  The AUTHENTICATED requester, from core's query context.
   * @returns {Promise<{ok: boolean, error?: string}>}
   */
  async handleQuery(data, user) {
    const refusal = refuseQuery(user, game.i18n.localize("SDE.crawlStrip.refuse.rollbacks"));
    if (refusal) return refusal;
    if (data?.action !== "rollbackMove") return { ok: false, error: game.i18n.localize("SDE.crawlStrip.movement.unknownAction") };

    // The requester must be a GM or an owner of the token's actor. The old
    // raw-socket version read the id out of the payload and its own comment
    // called it "advisory (not authenticated)" — which meant naming a GM rolled
    // back any token on the map.
    //
    // Resolve the token the same canvas-free way rollback() does: a canvas-only
    // lookup here rejected every request whose token wasn't on the responding
    // GM's viewed scene (or any request at all on a headless GM), silently.
    const actor = this._resolveTokenDoc(data.tokenId)?.actor;
    if (!actor) return { ok: false, error: game.i18n.localize("SDE.crawlStrip.movement.tokenGone") };
    const auth = authorizeActorFor(actor.id, user);
    if (!auth.ok) return { ok: false, error: game.i18n.localize("SDE.crawlStrip.movement.notYours") };

    await this.rollback(data.tokenId);
    return { ok: true };
  },

  // ── Ruler installation ────────────────────────────────────────────────────

  _installRulers() {
    const tokens = canvas.tokens?.placeables ?? [];
    for (const token of tokens) {
      if (token.ruler instanceof SDETokenRuler) continue;
      try { token.ruler?.destroy(); } catch(_e) {}
      token.ruler = new SDETokenRuler(token);
      token.ruler.draw().catch(() => {});
    }
  },

  // ── preUpdateToken ────────────────────────────────────────────────────────

  /**
   * The registered preUpdateToken handler, as a named seam so tests can drive
   * the real cancellation path (including the rollback bypass) without a live
   * Foundry client. Returns the hook's verdict verbatim: a literal false
   * cancels the update, undefined lets it through.
   */
  _onPreUpdateToken(doc, changes, opts, userId) {
    if (opts?.[MODULE_ID]?.rollback) return; // skip accounting for rollback moves
    if (opts?.[MODULE_ID]?.mountGrow) return; // a mount's token grown to 2x2 when mounted (#326): a size change, not a move
    // A rider carried by its mount (#326): the mount's move paid for it, and the out-of-turn lock does not apply.
    if (isCarryMovement(opts?._movement?.[doc.id])) { delete this._pendingDeduct[doc.id]; return; }
    // On a battle map a ship moves by its captain's turn and its own limit (ship-tokens.mjs), not by this budget.
    if (doc.actor?.type === BOAT && isBattleScale(doc.parent?.grid)) return;
    const moves = changes.x !== undefined || changes.y !== undefined;
    // Compute and cache the distance now, while we still have old position.
    if (moves && CrawlState.isActive) {
      let ft = updateFeet(doc, changes);
      // Ctrl+Z (core's undo of a recorded move is an isUndo update). Core keeps undo history across turns,
      // so only the feet spent THIS turn are walked back free and refunded; the rest is an ordinary move,
      // charged and refused over budget. The out-of-turn lock below applies as to any move.
      if (opts?.isUndo) {
        const stored = doc.getFlag(MODULE_ID, "moveRemaining");
        const full = doc.actor ? Math.round(_getBaseSpeed(doc.actor, doc) / 5) * 5 : 0;
        const spentThisTurn = typeof stored === "number" ? Math.max(0, full - stored) : 0;
        // Refunding r feet and charging the other (ft - r) nets to ft - 2r against the budget.
        ft -= 2 * Math.min(ft, spentThisTurn);
      }
      this._pendingDeduct[doc.id] = ft;
    }
    // Block move if it exceeds remaining movement
    return this._onPreUpdate(doc, changes, userId, this._pendingDeduct[doc.id]);
  },

  _onPreUpdate(doc, changes, userId, precomputedFt) {
    // Out-of-turn lock (issue #14). Checked BEFORE the CrawlState.isActive
    // gate below: the lock is a standalone combat feature that must work
    // whether or not the crawl strip is running. The decision path is fully
    // synchronous — a cancelling preUpdateToken hook must return a literal
    // false, and an async/awaited decision returns a truthy promise that
    // Foundry lets through. Every input below is a plain property read or
    // collection call; nothing is awaited before the return.
    //
    // Invariant that makes `game.user.isGM` the acting user's GM status:
    // only the INITIATING client's preUpdateToken return is honoured —
    // ClientDatabaseBackend.#preUpdateDocumentArray drops the update before
    // socket dispatch, so receiving clients never run the public pre-hook.
    // The acting user is therefore always the local user here. (Undocumented
    // internal; if a future Foundry changes it, the strict equivalent is
    // game.users.get(userId)?.isGM.)
    const combat = game.combat;
    // Out-of-combat order state (issue #14, part 2): the lock engages only
    // once EVERY crawl member has rolled — an incomplete order is not an
    // order, so a party mid-roll is never partially frozen (the combat
    // regime's principle: tokens outside the combat are never locked). A
    // member who never rolls suspends the lock for everyone, visibly, rather
    // than dodging it for themselves. All reads are synchronous property/
    // getter reads of CrawlState; nothing is awaited before the return.
    const members = CrawlState.members ?? [];
    const oocMemberCount = members.length;
    const oocRolledCount = members.filter(id => hasOocRoll(CrawlState.oocInitiative, id)).length;
    // Identify the combatant by (sceneId, tokenId) — the pair core itself uses
    // (foundry.mjs:51928). Embedded ids are only unique within their parent
    // scene, so a duplicated scene carries tokens with the SAME _id as the
    // original: matching on tokenId alone would lock a player's token on the
    // copy while combat runs on the original, with no combat visible to them.
    // Legitimately off-scene combatants still match, because their recorded
    // sceneId is their own scene.
    const sceneId = doc.parent?.id;
    if (shouldBlockMovement({
      enabled: game.settings.get(MODULE_ID, "lockMovementOutOfTurn") && !(freeCrawl() && !combat?.started),
      combatActive: !!combat?.started,
      isGM: game.user?.isGM ?? false,
      isCombatant: combat?.combatants?.some(
        (c) => c.tokenId === doc.id && c.sceneId === sceneId) ?? false,
      isCurrentCombatant: combat?.combatant?.tokenId === doc.id
        && combat?.combatant?.sceneId === sceneId,
      movesPosition: changes.x !== undefined || changes.y !== undefined,
      oocMemberCount,
      oocRolledCount,
      hasOocHolder: CrawlState.oocTurn != null,
      isOocMember: members.includes(doc.actorId),
      isCurrentOocHolder: CrawlState.oocTurn === doc.actorId,
    })) {
      // The outer hook may have cached a precomputed segment for this token;
      // a move that never committed must not leave it behind for updateToken.
      delete this._pendingDeduct[doc.id];
      this._clearRulerLoop(doc.id);
      this._warnLockedMove(doc.id, userId);
      return false;
    }

    if (!CrawlState.isActive) return;
    if (changes.x === undefined && changes.y === undefined) return;

    const actor = doc.actor;
    if (!actor) return;

    const inCombat = CrawlState.mode === "combat";
    const isMember = CrawlState.members.includes(doc.actorId);
    if (!isMember && !inCombat) return;

    const enforce = inCombat
      ? game.settings.get(MODULE_ID, "combatEnforceBudget")
      : game.settings.get(MODULE_ID, "oocEnforceBudget");
    if (!enforce || freeMove()) return;

    const stored = doc.getFlag(MODULE_ID, "moveRemaining");
    const moveRemaining = (typeof stored === "number") ? stored : _getBaseSpeed(actor, doc);

    const segFt = precomputedFt ?? updateFeet(doc, changes);

    // Shadowdark has no Rush — the cap is just moveRemaining in both modes.
    const limit = moveRemaining;

    if (segFt > limit) {
      delete this._pendingDeduct[doc.id];
      if (userId === game.userId) {
        const msg = game.i18n.format("SDE.crawlStrip.movement.onlyRemaining", { name: actor.name, n: Math.max(0, moveRemaining) });
        ui.notifications.warn(msg);
        this._clearRulerLoop(doc.id);
      }
      return false;
    }
  },

  // ── Blocked-move helpers (out-of-turn lock + budget refusal) ──────────────

  /**
   * Warn the acting player that their move was refused. Debounced per token
   * so a drag that fires preUpdateToken once per segment posts a single
   * notification instead of a dozen.
   */
  _warnLockedMove(tokenId, userId) {
    if (userId !== game.userId) return;
    const now = Date.now();
    if (now - (this._lockWarnedAt[tokenId] ?? 0) < 1000) return;
    this._lockWarnedAt[tokenId] = now;
    ui.notifications?.warn(game.i18n.localize("SDE.notifications.notYourTurn"));
  },

  /**
   * Clear a token's measurement ruler and grid highlight after a refused
   * move. #continueMovement may redraw the ruler after the first clear, so
   * keep trying briefly. Shared by both block paths: the out-of-turn lock
   * and the budget refusal.
   */
  _clearRulerLoop(tokenId) {
    let attempts = 0;
    const clearLoop = setInterval(() => {
      const token = canvas.tokens?.get(tokenId);
      token?.ruler?.clear();
      const h = canvas.interface?.grid?.highlight?.children
        ?.find((c) => c.name === `TokenRuler.${tokenId}`);
      if (h) h.visible = false;
      if (++attempts >= 10) clearInterval(clearLoop);
    }, 50);
  },

  // ── Rollback ──────────────────────────────────────────────────────────────

  /**
   * Resolve a token DOCUMENT from its id without needing a canvas: the client
   * doing the work may be viewing a different scene, or be a headless client
   * with the canvas disabled entirely (this world's always-on bridge GM runs
   * core.noCanvas). A canvas-only lookup silently drops the request in both
   * cases. Rollback is a document update, so no canvas is needed at all.
   *
   * Shared by rollback() and the socket relay's permission gate ON PURPOSE:
   * when the gate resolved the token one way and rollback() another, the gate
   * rejected requests the rollback could have served, and the gap was invisible
   * — the request just vanished.
   */
  _resolveTokenDoc(tokenId) {
    return canvas.tokens?.get(tokenId)?.document
      ?? game.combat?.scene?.tokens.get(tokenId)
      ?? game.scenes.active?.tokens.get(tokenId)
      ?? game.scenes.find((s) => s.tokens.get(tokenId))?.tokens.get(tokenId);
  },

  async rollback(tokenId) {
    // Players relay to a GM (only GM clients may write the rollback).
    if (!game.user.isGM) {
      await relayToGM(MOVEMENT_QUERY, { action: "rollbackMove", tokenId }, { label: game.i18n.localize("SDE.crawlStrip.relay.rollbacks") });
      return;
    }
    const doc = this._resolveTokenDoc(tokenId);
    if (!doc) return;
    // The turn-start snapshot lives on the token DOCUMENT (written by whichever
    // GM ran the reset), so any GM — in particular the active GM answering the
    // player relay — can serve the rollback. The in-memory copy is only a
    // fallback for a turn begun before this fix deployed.
    const start = doc.getFlag(MODULE_ID, "turnStart") ?? this._turnStartPos[tokenId];
    if (!start) { ui.notifications.warn(game.i18n.localize("SDE.crawlStrip.movement.noStart")); return; }

    const actor = doc.actor;

    // Displace back to the turn-start position (bypass wall collision).
    // Restore elevation/level when the snapshot carries them (levelled scenes:
    // same square, wrong floor otherwise); an old {x,y}-only snapshot omits
    // them and inherits the token's current values, i.e. the old behaviour.
    //
    // An explicit "displace" waypoint replaces the deprecated `teleport: true`
    // operation option (removed in v15) with identical semantics: no wall
    // collision (walls: null), zero movement cost, no path measurement. The
    // restored fields must live ON the waypoint — core overwrites the changes'
    // movement fields from the final waypoint, filling omitted ones from
    // _source — so a changes-only elevation/level would be discarded.
    const waypoint = {
      x: start.x, y: start.y,
      ...(start.elevation !== undefined ? { elevation: start.elevation } : {}),
      ...(start.level ? { level: start.level } : {}),
      action: "displace", snapped: false, explicit: false, checkpoint: true,
    };
    await doc.update({ x: start.x, y: start.y }, {
      movement: { [doc.id]: { waypoints: [waypoint] } },
      animate: false, [MODULE_ID]: { rollback: true, onShip: start.onShip }, ...UNRECORDED,
    });

    // Wipe the recorded movement path. Core draws the token's turn movement as
    // a canvas trail from `_movementHistory` (populated whenever a combat is
    // started — see TokenDocument#_shouldRecordMovementHistory); the displace
    // above returns the token to its start square but leaves that trail behind,
    // so the just-undone path stays drawn until the next turn reset. Clearing it
    // makes the rollback visually fresh. No-ops when history is already empty
    // (out-of-combat crawl moves record nothing), so it's safe in both modes.
    await doc.clearMovementHistory();

    // Drop the drawn ruler + its grid highlight for this token, matching the
    // post-move clear above. clearMovementHistory resets the underlying state,
    // but the SDETokenRuler graphics + the `TokenRuler.<id>` highlight child
    // already rendered on canvas don't refresh away on their own, so the old
    // path would linger visually until the next selection/move. Canvas-guarded:
    // a headless GM serving a player relay has no token here.
    const placeable = canvas.tokens?.get(doc.id);
    if (placeable) {
      placeable.ruler?.clear();
      const highlight = canvas.interface?.grid?.highlight?.children
        ?.find((c) => c.name === `TokenRuler.${doc.id}`);
      if (highlight) highlight.visible = false;
    }

    // Refund full turn movement (base speed — no Rush in Shadowdark)
    if (actor) {
      const fullSpeed = Math.round(_getBaseSpeed(actor, doc) / 5) * 5;
      await replaceModuleFlag(doc, "moveRemaining", fullSpeed, {}, UNRECORDED);
      CrawlStrip.queueRender();
      ui.notifications.info(game.i18n.format("SDE.crawlStrip.movement.rolledBack", { name: actor.name }));
    }
  },

  // ── Turn management ───────────────────────────────────────────────────────

  async resetToken(tokenDoc) {
    const actor = tokenDoc?.actor;
    const speed = _getBaseSpeed(actor, tokenDoc);
    // One update carrying both flags (was a setFlag for moveRemaining alone):
    // the turn-start snapshot must live on the DOCUMENT so the crawl anchor
    // captured by the clicking GM is readable by whichever GM serves a later
    // rollback — with the rollback socket gated to the active GM, a
    // client-local snapshot on a different GM was unreachable.
    await tokenDoc.update({
      [`flags.${MODULE_ID}.moveRemaining`]: Math.round(speed / 5) * 5,
      [`flags.${MODULE_ID}.turnStart`]: {
        x: tokenDoc._source?.x ?? tokenDoc.x,
        y: tokenDoc._source?.y ?? tokenDoc.y,
        elevation: tokenDoc._source?.elevation ?? tokenDoc.elevation,
        onShip: shipIdOf(tokenDoc),   // two may lie over each other there
        ...(tokenDoc._source?.level ? { level: tokenDoc._source.level } : {}),
      },
    }, UNRECORDED);
  },

  /**
   * Reset moveRemaining + snapshot turn-start for every combatant.
   * Triggered on combatStart and on combat round/turn changes.
   */
  async resetAll() {
    const combat = game.combat;
    if (combat) {
      // Batched: one updateEmbeddedDocuments per scene instead of one awaited
      // setFlag round-trip per combatant — N combatants used to mean N
      // document updates AND N strip re-renders on every turn/round change.
      const byScene = new Map();
      for (const c of combat.turns) {
        const tokenDoc = c.token;
        if (!tokenDoc?.parent) continue;
        const speed = _getBaseSpeed(tokenDoc.actor, tokenDoc);
        if (!byScene.has(tokenDoc.parent)) byScene.set(tokenDoc.parent, []);
        const startPos = {
          x: tokenDoc._source?.x ?? tokenDoc.x,
          y: tokenDoc._source?.y ?? tokenDoc.y,
          // Elevation + level too: on a levelled scene (v14 scene levels) an
          // x/y-only rollback returns the token to the right square on the
          // WRONG floor if it took stairs mid-turn.
          elevation: tokenDoc._source?.elevation ?? tokenDoc.elevation,
          onShip: shipIdOf(tokenDoc),
          ...(tokenDoc._source?.level ? { level: tokenDoc._source.level } : {}),
        };
        byScene.get(tokenDoc.parent).push({
          _id: tokenDoc.id,
          [`flags.${MODULE_ID}.moveRemaining`]: Math.round(speed / 5) * 5,
          // Snapshot document-side, in the SAME batched write: since the
          // active-GM gating (3d54e0b) only one client runs this reset, so a
          // client-local snapshot left every OTHER GM unable to serve a
          // rollback (or worse, serving a stale one). Any GM can read a flag.
          [`flags.${MODULE_ID}.turnStart`]: startPos,
        });
        this._turnStartPos[tokenDoc.id] = startPos;
      }
      for (const [scene, updates] of byScene) {
        await scene.updateEmbeddedDocuments("Token", updates, UNRECORDED);
      }
    }
    CrawlStrip.queueRender();
  },

  /**
   * Reset moveRemaining + snapshot anchor for crawl members.
   * Called from CrawlState.startCrawl / nextCrawlTurn / addMembers.
   *
   * `actorIds` (defaulting to the world-scoped roster) are resolved to their
   * token on the scene this GM views AND the active scene, the one players are
   * on: the party may stand on another map than the GM is looking at, and the
   * Bridge has no canvas at all. A member with no token there is skipped (its
   * movement is only tracked on scenes where it's actually placed). The
   * `_turnStartPos` snapshot is keyed by the resolved token id so rollback,
   * which reads it by token id, stays consistent.
   */
  async resetCrawl(actorIds = null) {
    const ids = actorIds ?? CrawlState.members;
    for (const scene of new Set([canvas?.scene, game.scenes?.active].filter(Boolean))) {
      for (const actorId of ids) {
        const tokenDoc = scene.tokens.find(t => t.actorId === actorId);
        if (!tokenDoc) continue;
        await this.resetToken(tokenDoc);
        this._turnStartPos[tokenDoc.id] = {
          x: tokenDoc._source?.x ?? tokenDoc.x,
          y: tokenDoc._source?.y ?? tokenDoc.y,
        };
      }
    }
    CrawlStrip.queueRender();
  },

  // ── Strip read API ────────────────────────────────────────────────────────

  /**
   * Read the stored moveRemaining flag for a token, falling back to the
   * token's effective base speed (which is actor-aware — NPCs use their
   * statblock `system.move`) when no flag is set yet.
   */
  remainingFor(tokenDoc, mode) {
    const stored = tokenDoc?.getFlag?.(MODULE_ID, "moveRemaining");
    if (typeof stored === "number") return stored;
    return this.budgetFor(mode, tokenDoc);
  },

  /**
   * Back-compat shim — used = budget − remaining. Returns 0 when no token.
   */
  usedFor(tokenDoc, mode) {
    if (!tokenDoc) return 0;
    return Math.max(0, this.budgetFor(mode, tokenDoc) - this.remainingFor(tokenDoc, mode));
  },

  /**
   * Movement budget. Actor-aware when a tokenDoc is passed:
   *   - NPCs in combat → parsed from `actor.system.move` (close/near/double/triple/far/etc.)
   *   - PCs / no token → module setting for the mode
   */
  budgetFor(mode, tokenDoc = null) {
    if (tokenDoc?.actor) {
      // _getBaseSpeed reads CrawlState.mode internally; we pass actor+token and trust it
      const ft = _getBaseSpeed(tokenDoc.actor, tokenDoc);
      if (typeof ft === "number") return ft;
    }
    return mode === "combat"
      ? game.settings.get(MODULE_ID, "combatMovementDefault")
      : game.settings.get(MODULE_ID, "oocMovementBudget");
  },

  // ── Crawl-state integration shims ─────────────────────────────────────────
  // CrawlState's startCrawl / nextCrawlTurn / addMembers still call these
  // names from the previous tracker — keep them as aliases for resetCrawl so
  // crawl-state.mjs doesn't need to change its API surface.

  async captureCrawlAnchors() {
    if (!game.user.isGM) return;
    await this.resetCrawl();
  },

  async captureCrawlAnchorsFor(tokenIds) {
    if (!game.user.isGM) return;
    if (!Array.isArray(tokenIds) || tokenIds.length === 0) return;
    await this.resetCrawl(tokenIds);
  },

  async clearCrawlAnchors() {
    if (!game.user.isGM) return;
    // Every scene, and only tokens that carry an anchor: one left on a map the GM was not viewing would send a
    // rollback in the next crawl back to where this one began.
    const anchored = (t) => t.flags?.[MODULE_ID]?.moveRemaining !== undefined || t.flags?.[MODULE_ID]?.turnStart !== undefined;
    const tokens = (game.scenes?.contents ?? []).flatMap((s) => s.tokens.contents.filter(anchored));
    for (const t of tokens) {
      // One update deleting both flags (the turnStart snapshot now lives
      // document-side too) — same round-trip count as the old unsetFlag.
      await t.update({
        [`flags.${MODULE_ID}.moveRemaining`]: _del,
        [`flags.${MODULE_ID}.turnStart`]: _del,
      }, UNRECORDED).catch(() => {});
    }
    this._turnStartPos = {};
  },
};
