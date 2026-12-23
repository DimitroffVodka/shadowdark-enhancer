/**
 * Shadowdark Enhancer — Boat actor sheet (the ship sheet).
 *
 * A party-like container (see VehicleSheet): Overview / Deck / Weapons / Hold /
 * Notes. The header carries the type picker, the hull (HP, state), AC, speed,
 * passengers and crew. Siege weapons are cards that assemble, reload and fire
 * by the book; the rules themselves live in ship-rules.mjs (PGWR pp.118-119).
 */

import { MODULE_ID } from "../shared/module-id.mjs";
import { VehicleSheet, injectActorHeaderButtons } from "./vehicle-sheet.mjs";
import { promptSiegeAttack } from "./vehicle-rolls.mjs";
import { BOAT_MANIFEST } from "../importer/boats/boat-parser.mjs";
import { findMonsterPack } from "../importer/monsters/monster-pack.mjs";
import {
  shipState, repairQuote, presetUpdate, siegeFlag, siegeState, fireRefusal, reloadRefusal, toggleAssembly,
  afterFire, afterReload, damageFormula, moveFeet, hitsTargets, isSiegeAmmo, holdSlots, MAX_SIEGE_WEAPONS, SIEGE_ASSEMBLY_ROUNDS, AMMO_SLOTS, SIEGE_SLOTS,
} from "./ship-rules.mjs";
import { deckSpot, isBattleScale } from "./ship-tokens-core.mjs";
import { currentCombat, shipMoved, shipMoveRefusal, moveShip, beginSinking, advanceSinking, shipInFight } from "./ship-combat.mjs";

const L = (key) => game.i18n.localize(key);
const F = (key, data) => game.i18n.format(key, data);
const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));

/** Imported boats (the Importer's PGWR p.118 rows), by lowercased type name. */
export async function importedBoats() {
  const out = new Map();
  const pack = findMonsterPack();
  if (!pack) return out;
  const index = await pack.getIndex({ fields: ["system"] });
  for (const e of index) {
    if (e.type !== `${MODULE_ID}.boat`) continue;
    const key = String(e.system?.boatType || e.name || "").toLowerCase();
    if (key && !out.has(key)) out.set(key, e.system);
  }
  return out;
}

const STATE_LABEL = {
  afloat: "SDE.ship.state.afloat", damaged: "SDE.ship.state.damaged",
  sinking: "SDE.ship.state.sinking", sunk: "SDE.ship.state.sunk",
};
const PROP_LABEL = {
  crew: "SDE.boat.prop.crew", fast: "SDE.boat.prop.fast", rowGalley: "SDE.boat.prop.rowGalley",
  unseaworthy: "SDE.boat.prop.unseaworthy", weapons: "SDE.boat.prop.weapons",
};

export class BoatSheet extends VehicleSheet {
  /** @override On a battle map a ship has a deck to stand on, and they are this ship's though another lies over it. */
  _deckSpot(doc, n, grid) {
    const spot = isBattleScale(doc.parent?.grid) ? deckSpot(doc, this.document.system.boatType, n, grid) : null;
    return spot && { ...spot, flags: { [MODULE_ID]: { onShip: doc.id } } };
  }

  static DEFAULT_OPTIONS = {
    // `shadowdark` + `sheet` keep this AppV2 sheet in the system's family; the
    // shared kit (`sde-ui`) follows the client's light or dark theme.
    classes: ["shadowdark", "shadowdark-enhancer", "sde-ui", "sde-vehicle-sheet", "sde-ship"],
    position: { width: 640, height: 760 },
    window: { icon: "fa-solid fa-sailboat" },
    actions: {
      beginSinking: BoatSheet.prototype._onBeginSinking,
      advanceSinking: BoatSheet.prototype._onAdvanceSinking,
      stopSinking: BoatSheet.prototype._onStopSinking,
      sinkChance: BoatSheet.prototype._onSinkChance,
      rightShip: BoatSheet.prototype._onRightShip,
      repairShip: BoatSheet.prototype._onRepairShip,
      assembleWeapon: BoatSheet.prototype._onAssembleWeapon,
      reloadWeapon: BoatSheet.prototype._onReloadWeapon,
      fireWeapon: BoatSheet.prototype._onFireWeapon,
      moveShip: BoatSheet.prototype._onMoveShip,
    },
  };

  static PARTS = {
    body: { template: `modules/${MODULE_ID}/templates/actors/boat-sheet.hbs` },
  };

  get occupantLabel() { return "SDE.boat.passengersCrew"; }

  /** Title the window with just the vessel's name, like a Shadowdark actor sheet. */
  get title() { return this.document.name; }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const sys = this.document.system;
    const combat = currentCombat();

    // Header: type picker, hull, crew.
    const presets = await importedBoats();
    const type = sys.boatType ?? "";
    const names = BOAT_MANIFEST.map((b) => b.name);
    if (type && !names.some((n) => n.toLowerCase() === type.toLowerCase())) names.push(type);
    context.typeOptions = names.map((n) => ({ value: n, label: n, selected: n.toLowerCase() === type.toLowerCase() }));
    context.noType = !type;
    context.needsImport = presets.size === 0;

    const st = shipState(sys);
    context.ship = {
      ...st,
      label: L(STATE_LABEL[st.key]),
      chip: st.key === "afloat" ? "ok" : st.key === "damaged" ? "warn" : "bad",
      bar: st.key === "afloat" ? "ok" : st.key === "damaged" ? "warn" : "bad",
      noRoll: st.key === "sinking" && st.rounds === null,
    };
    context.repair = repairQuote(sys);
    context.propChips = Object.keys(PROP_LABEL).filter((p) => sys.properties?.[p]).map((p) => ({ label: L(PROP_LABEL[p]) }));
    context.passengerRoom = (context.derived.capacity ?? 0) - context.occupantCount;
    context.overCapacity = context.passengerRoom < 0;

    // Deck roster.
    context.captain = context.occupants.find((o) => o.isCaptain) ?? null;
    context.gunners = context.occupants.filter((o) => o.isGunner);

    // Weapons: one card per mount.
    const ammoItem = this._ammoItem();
    const ammo = Number(ammoItem?.system?.quantity ?? 0);
    const aboard = context.occupants.filter((o) => !o.broken);
    const gunner = aboard.find((o) => o.isGunner)?.uuid ?? "";
    const moved = shipMoved(this.document, combat);
    context.ammo = { count: ammo, name: ammoItem?.name ?? L("SDE.ship.ammo") };
    context.weapons = this._siegeItems().map((item) => {
      const s = siegeState(this._flagFor(item, aboard, gunner), combat);
      const props = this._weaponProps(item);
      const refusal = fireRefusal(s, ammo, moved);
      const die = this._damageDie(item);
      return {
        id: item.id, name: item.name, img: item.img,
        damage: die ? damageFormula(die, false) : "",
        blast: props.blast, exploding: props.exploding,
        assembled: s.assembled, working: s.working, roundsLeft: s.roundsLeft,
        workingLabel: s.working ? F(s.workingTo ? "SDE.ship.weapon.assembling" : "SDE.ship.weapon.dismantling", { rounds: s.roundsLeft }) : "",
        loaded: s.loaded, reloadedThisRound: s.reloadedThisRound,
        operators: aboard.map((o) => ({ value: o.uuid, label: o.isGunner ? F("SDE.vehicle.gunnerOption", { name: o.name }) : o.name, selected: o.uuid === s.operator })),
        hasOperator: !!s.operator,
        fireBlocked: refusal ? F(refusal, { item: item.name }) : "",
        reloadBlocked: reloadRefusal(s) ? F(reloadRefusal(s), { item: item.name }) : "",
      };
    });
    context.weaponCount = context.weapons.length;
    context.canMount = !!sys.properties?.weapons;
    context.emptyMounts = context.canMount
      ? Array.from({ length: Math.max(0, MAX_SIEGE_WEAPONS - context.weapons.length) }, (_, i) => i) : [];
    context.inCombat = !!combat;
    context.roundFeet = moveFeet(sys);
    // A ship in this fight counts its sinking down each round; any other keeps the manual Next round.
    context.sinkingAuto = !!combat && shipInFight(this.document);
    // The ship in the fight (PGWR p.118): Move on the captain's turn, once a round.
    const moveBlocked = combat ? shipMoveRefusal(this.document) : null;
    context.fight = combat ? {
      moved, feet: moveFeet(sys),
      moveBlocked: moveBlocked ? F(moveBlocked, { name: this.document.name }) : "",
    } : null;

    // Hold: cargo, ammunition at 2 a piece, dismantled weapons at 30.
    const ammoClasses = this._siegeItems().map((i) => i.system?.ammoClass).filter(Boolean);
    for (const it of context.items) {
      it.ammo = isSiegeAmmo(it.name, ammoClasses);
      if (it.ammo) it.slots = Math.max(0, it.quantity) * AMMO_SLOTS;
    }
    const used = holdSlots(context.items, context.weapons);
    context.dismantled = context.weapons.filter((w) => !w.assembled);
    context.siegeSlots = SIEGE_SLOTS;
    const max = Number(sys.gearSlots?.max ?? 0);
    context.slotInfo = { used, max, over: max > 0 && used > max, pct: max > 0 ? Math.min(100, Math.round((used / max) * 100)) : 0 };
    return context;
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    injectActorHeaderButtons(this.element);
    if (!this.isEditable) return;
    this.element.querySelector("select[data-boat-type]")
      ?.addEventListener("change", (e) => this._onPickType(e.currentTarget.value));
    for (const sel of this.element.querySelectorAll("select[data-operator]")) {
      sel.addEventListener("change", () => this._setSiege(sel.closest("[data-item-id]")?.dataset.itemId,
        (f) => ({ ...f, operator: sel.value })));
    }
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  _siegeItems() { return this.document.items.filter((i) => this._isSiegeWeapon(i)); }

  _itemFrom(target) { return this.document.items.get(target.closest("[data-item-id]")?.dataset.itemId); }

  /** The weapon's flag with the operator resolved: the chosen one if still aboard, else a Gunner. */
  _flagFor(item, aboard, gunner) {
    const flag = item.getFlag(MODULE_ID, "siege") ?? undefined;
    const chosen = flag?.operator && aboard.some((o) => o.uuid === flag.operator) ? flag.operator : gunner;
    return { ...(flag ?? {}), operator: chosen };
  }

  async _aboard() {
    const uuids = this.document.system.occupants ?? [];
    const roles = this.document.system.roles ?? [];
    const actors = (await Promise.all(uuids.map((u) => fromUuid(u).catch(() => null)))).filter(Boolean);
    const gunner = actors.find((a) => roles.some((r) => r.uuid === a.uuid && r.role === "gunner"))?.uuid ?? "";
    return { actors, aboard: actors.map((a) => ({ uuid: a.uuid })), gunner };
  }

  async _setSiege(itemId, fn) {
    const item = this.document.items.get(itemId);
    if (!item) return;
    await item.setFlag(MODULE_ID, "siege", fn(siegeFlag(item.getFlag(MODULE_ID, "siege"))));
  }

  /** The hold's siege ammunition item (first match), if any. */
  _ammoItem() {
    const classes = this._siegeItems().map((i) => i.system?.ammoClass).filter(Boolean);
    return this.document.items.find((i) => !this._isSiegeWeapon(i) && isSiegeAmmo(i.name, classes)) ?? null;
  }

  _damageDie(item) {
    return item.getFlag(MODULE_ID, "siegeDamage") || item.system?.damage?.oneHanded || item.system?.damage?.twoHanded || "";
  }

  /** Blast / Exploding from the weapon's Property items (the importer attaches them). */
  _weaponProps(item) {
    const names = (item.system?.properties ?? [])
      .map((p) => (typeof p === "string" ? globalThis.fromUuidSync?.(p)?.name : p?.name) ?? "").join(" ");
    return { blast: /\bblast\b/i.test(names), exploding: /\bexploding\b/i.test(names) };
  }

  // ── Type, repairs ──────────────────────────────────────────────────────────

  async _onPickType(type) {
    if (!type) return;
    const src = (await importedBoats()).get(type.toLowerCase());
    if (!src) {
      await this.document.update({ "system.boatType": type });
      ui.notifications?.info(F("SDE.ship.notify.noPreset", { type }));
      return;
    }
    await this.document.update(presetUpdate(type, src));
  }

  async _onRepairShip() {
    const q = repairQuote(this.document.system);
    if (!q.damage) return;
    // A repaired hull floats: any sinking or Sunk state ends with it.
    await this.document.update({ "system.hp.value": this.document.system.hp.max, "system.sinking.active": false, "system.sinking.roundsRemaining": 0 });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.document }),
      content: `<p><strong>${F("SDE.ship.chat.repaired", { name: esc(this.document.name) })}</strong><br>${F("SDE.ship.chat.repairCost", { hp: q.damage, gp: q.gp })}</p>`,
      flags: { [MODULE_ID]: { vehicleRoll: true } },
    });
  }

  // ── Siege weapons (PGWR p.119) ─────────────────────────────────────────────

  async _onAssembleWeapon(event, target) {
    const item = this._itemFrom(target);
    if (!item) return;
    const combat = currentCombat();
    const before = siegeState(item.getFlag(MODULE_ID, "siege"), combat);
    if (before.working) return;
    await this._setSiege(item.id, (f) => toggleAssembly(f, combat));
    if (!combat) return;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.document }),
      content: `<p>${F(before.assembled ? "SDE.ship.chat.dismantleBegins" : "SDE.ship.chat.assembleBegins",
        { item: esc(item.name), rounds: SIEGE_ASSEMBLY_ROUNDS, round: combat.round + SIEGE_ASSEMBLY_ROUNDS })}</p>`,
    });
  }

  async _onReloadWeapon(event, target) {
    const item = this._itemFrom(target);
    if (!item) return;
    const combat = currentCombat();
    const { actors, aboard, gunner } = await this._aboard();
    const s = siegeState(this._flagFor(item, aboard, gunner), combat);
    const why = reloadRefusal(s);
    if (why) { ui.notifications?.warn(F(why, { item: item.name })); return; }
    const operator = actors.find((a) => a.uuid === s.operator);
    await this._setSiege(item.id, (f) => ({ ...afterReload(f, combat), operator: s.operator }));
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: operator ?? this.document }),
      content: `<p>${F(combat ? "SDE.ship.chat.reloadCombat" : "SDE.ship.chat.reload", { operator: esc(operator?.name), item: esc(item.name) })}</p>`,
    });
  }

  /**
   * Fire: the operator's attack and the damage in one chat card. The operator
   * uses their ranged attack (DEX plus flat bonuses; designer's ruling), the
   * damage rolls Exploding out and notes Blast. Then the weapon is empty and
   * one ammunition leaves the hold.
   */
  async _onFireWeapon(event, target) {
    const item = this._itemFrom(target);
    if (!item) return;
    const combat = currentCombat();
    const { actors, aboard, gunner } = await this._aboard();
    const flag = this._flagFor(item, aboard, gunner);
    const s = siegeState(flag, combat);
    const ammoItem = this._ammoItem();
    const ammo = Number(ammoItem?.system?.quantity ?? 0);
    const why = fireRefusal(s, ammo, shipMoved(this.document, combat));
    if (why) { ui.notifications?.warn(F(why, { item: item.name })); return; }
    const operator = actors.find((a) => a.uuid === s.operator);
    if (!operator) { ui.notifications?.warn(F("SDE.ship.refuse.noOperator", { item: item.name })); return; }
    const die = this._damageDie(item);
    if (!die) { ui.notifications?.warn(F("SDE.vehicle.notify.noDamageDie", { item: item.name })); return; }

    const picked = await promptSiegeAttack({
      title: F("SDE.vehicle.attackTitle", { item: item.name }),
      operators: [{ value: operator.uuid, label: operator.name }],
    });
    if (!picked) return;

    const ranged = item.system?.type !== "melee";
    const abl = ranged ? "dex" : "str";
    const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
    const b = operator.system?.bonuses ?? {};
    const bonus = num(operator.system?.abilities?.[abl]?.mod)
      + num(b.attackBonus) + (ranged ? num(b.rangedAttackBonus) : num(b.meleeAttackBonus));
    const d20 = picked.mode === "advantage" ? "2d20kh1" : picked.mode === "disadvantage" ? "2d20kl1" : "1d20";
    const props = this._weaponProps(item);
    const attack = await new Roll(`${d20} + ${bonus}`).evaluate();
    const damage = await new Roll(damageFormula(die, props.exploding)).evaluate();

    const modeKey = picked.mode === "advantage" ? "SDE.ship.chat.withAdvantage"
      : picked.mode === "disadvantage" ? "SDE.ship.chat.withDisadvantage" : "";
    // At creatures or another ship (#603 Phase 2): the user's targets, the first one aimed at.
    // Each target token's own actor: a ship token not linked to its actor is a ship of its own, and sinks as one.
    const targets = [...(game.user.targets ?? [])].map((tok) => tok.actor)
      .filter((a) => a && a.uuid !== this.document.uuid);
    const acOf = (a) => Number(a.type === `${MODULE_ID}.boat` ? a.system.ac : a.system?.attributes?.ac?.value) || 0;
    const hit = new Set(hitsTargets(attack.total, targets.map(acOf), props.blast));
    const lines = [];
    for (const [i, a] of targets.entries()) {
      if (!hit.has(i)) { lines.push(`<li>${F("SDE.ship.chat.targetMiss", { target: esc(a.name), ac: acOf(a) })}</li>`); continue; }
      let applied = false;
      try {
        if (a.type === `${MODULE_ID}.boat`) {
          await a.update({ "system.hp.value": Math.max(0, Number(a.system.hp.value) - damage.total) });
          applied = true;
        } else if (typeof a.applyDamage === "function" && a.isOwner) {
          await a.applyDamage(damage.total);
          applied = true;
        }
      } catch (err) { console.warn(`${MODULE_ID} | siege damage`, err); }
      lines.push(`<li>${F(applied ? "SDE.ship.chat.targetHit" : "SDE.ship.chat.targetHitGm", { target: esc(a.name), ac: acOf(a), damage: damage.total })}</li>`);
    }
    const notes = [];
    if (props.exploding) notes.push(`<li>${L("SDE.ship.chat.exploding")}</li>`);
    if (props.blast) notes.push(`<li>${L("SDE.ship.chat.blast")}</li>`);
    const content = `<div class="sde-ship-fire">
      <h3>${F("SDE.ship.chat.fires", { item: esc(item.name), name: esc(this.document.name) })}</h3>
      <p>${F("SDE.ship.chat.operator", { operator: esc(operator.name), ability: abl.toUpperCase(), bonus: `${bonus >= 0 ? "+" : ""}${bonus}` })}${modeKey ? ` ${L(modeKey)}` : ""}</p>
      <h4>${L("SDE.ship.chat.attack")}</h4>${await attack.render()}
      <h4>${F("SDE.ship.chat.damage", { formula: damage.formula })}</h4>${await damage.render()}
      ${notes.length ? `<ul>${notes.join("")}</ul>` : ""}
      ${lines.length ? `<h4>${L("SDE.ship.chat.targets")}</h4><ul>${lines.join("")}</ul>` : ""}
      <p class="sde-ship-fire-foot">${F("SDE.ship.chat.afterFire", { left: ammo - 1, ammo: esc(ammoItem.name) })}</p>
    </div>`;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: operator }),
      content, rolls: [attack, damage],
      flags: { [MODULE_ID]: { vehicleRoll: true } },
    });
    await this._setSiege(item.id, (f) => ({ ...afterFire(f, combat), operator: s.operator }));
    await ammoItem.update({ "system.quantity": ammo - 1 });
  }

  // ── Sinking countdown helpers ────────────────────────────────────────────

  async _onBeginSinking() { await beginSinking(this.document); }

  /** By hand, when the ship isn't in a running fight (there each round counts by itself). */
  async _onAdvanceSinking() {
    const sys = this.document.system;
    if (!sys.sinking?.active || !(sys.sinking.roundsRemaining > 0)) return;
    await advanceSinking(this.document);
  }

  async _onMoveShip() { await moveShip(this.document); }

  async _onStopSinking() {
    await this.document.update({
      "system.sinking.active": false,
      "system.sinking.roundsRemaining": 0,
    });
  }

  async _onSinkChance() {
    const roll = await new Roll("1d6").evaluate();
    const sinks = roll.total === 1;
    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this.document }),
      flavor: `<strong>${L("SDE.boat.chat.sinkChance")}</strong><br>`
        + L(sinks ? "SDE.boat.chat.sinks" : "SDE.boat.chat.holds"),
      flags: { [MODULE_ID]: { vehicleRoll: true } },
    });
  }

  // ── Command: the Captain rights a capsized ship ──────────────────────────────

  /**
   * The Captain rights a capsized vessel with a DC 20 STR check. This is an
   * OPTIONAL Cursed Scroll 3 rule — the Western Reaches book has no capsize/right
   * mechanic (WR boats sink in 1d4 rounds at 0 HP). Kept as a labelled CS3 tool.
   * Rolled with the captain's STR; a Sea Wolf's Seafarer feature (advantage on
   * navigating/crewing checks) upgrades it to advantage automatically.
   */
  async _onRightShip() {
    const roles = this.document.system.roles ?? [];
    const capUuid = roles.find((r) => r.role === "captain")?.uuid;
    const captain = capUuid ? await fromUuid(capUuid).catch(() => null) : null;
    if (!captain) {
      ui.notifications?.warn(L("SDE.boat.notify.needCaptain"));
      return;
    }
    const str = Number(captain.system?.abilities?.str?.mod ?? 0) || 0;
    const seafarer = (captain.items ?? []).some(
      (i) => i.name?.toLowerCase() === "seafarer" || (i.type === "Class" && /sea\s*wolf/i.test(i.name ?? ""))
    );
    const d20 = seafarer ? "2d20kh1" : "1d20";
    const roll = await new Roll(`${d20} + ${str}`).evaluate();
    const success = roll.total >= 20;
    const sign = str >= 0 ? "+" : "";
    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: captain }),
      flavor: `<strong>${F("SDE.boat.chat.rightTitle", { name: esc(this.document.name) })}</strong> `
        + `<em>${L("SDE.boat.chat.rightRule")}</em><br>`
        + F(seafarer ? "SDE.boat.chat.rightRollSeafarer" : "SDE.boat.chat.rightRoll",
          { name: esc(captain.name), bonus: `${sign}${str}` })
        + " — "
        + L(success ? "SDE.boat.chat.righted" : "SDE.boat.chat.stillCapsized"),
      flags: { [MODULE_ID]: { vehicleRoll: true } },
    });
  }
}

// An assembly countdown and "reloaded this round" follow the combat round.
for (const hook of ["updateCombat", "deleteCombat"]) {
  globalThis.Hooks?.on(hook, () => {
    for (const app of foundry.applications.instances.values()) if (app instanceof BoatSheet && app.rendered) app.render();
  });
}
