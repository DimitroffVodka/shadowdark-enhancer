/**
 * Shadowdark Enhancer — ship rules (pure, node-tested).
 *
 * The Boat sheet's rules, kept free of Foundry so they can be tested:
 *   - Boats, PGWR p.118: passengers = HP, repairs 1 week and 1 gp per HP,
 *     sinking in 1d4 rounds at 0 HP, up to two siege weapons with Weapons,
 *     trebuchets on galleons only.
 *   - Siege weapons, PGWR p.119: 10 rounds to assemble or dismantle, reloading
 *     takes the operator's full turn and the weapon can't fire that round,
 *     ammunition 2 gear slots a piece, a weapon 30 slots, Blast and Exploding.
 *
 * No boat stats live here: a type's numbers come from the boats the GM
 * imported from their own Player's Guide (see boat-parser.mjs).
 *
 * A siege weapon's state is one module flag on the item, `siege`:
 *   { assembled, loaded, operator, pending, reload }
 *   pending = { to: bool, combatId, round } while assembling/dismantling in combat
 *   reload  = { combatId, round } the combat round it was reloaded in
 * A weapon with no flag (mounted before this sheet) reads as assembled and loaded.
 */

import { NEAR_FEET } from "../dying/dying-core.mjs";

export const SIEGE_ASSEMBLY_ROUNDS = 10;   // PGWR p.119
export const SIEGE_SLOTS = 30;             // PGWR p.119
export const AMMO_SLOTS = 2;               // PGWR p.119
export const MAX_SIEGE_WEAPONS = 2;        // PGWR p.118
export const CREW_PROPERTY_MIN = 4;        // PGWR p.118, Crew (C)

const PROPS = ["crew", "fast", "rowGalley", "unseaworthy", "weapons"];

/**
 * The ship's state for the header: afloat, damaged, sinking (with rounds left,
 * null when 0 HP and the 1d4 isn't rolled yet) or sunk.
 * @param {{hp?:{value:number,max:number}, sinking?:{active:boolean,roundsRemaining:number}}} sys
 */
export function shipState(sys) {
  const value = Number(sys?.hp?.value ?? 0);
  const max = Number(sys?.hp?.max ?? 0);
  const sinking = sys?.sinking ?? {};
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  if (sinking.active) {
    const rounds = Math.max(0, Number(sinking.roundsRemaining ?? 0));
    return rounds > 0 ? { key: "sinking", rounds, pct } : { key: "sunk", rounds: 0, pct };
  }
  if (value <= 0) return { key: "sinking", rounds: null, pct };
  return { key: value < max ? "damaged" : "afloat", rounds: null, pct };
}

/** Repairs: one week and 1 gp per HP of damage (PGWR p.118). */
export function repairQuote(sys) {
  const damage = Math.max(0, Number(sys?.hp?.max ?? 0) - Number(sys?.hp?.value ?? 0));
  return { damage, gp: damage, weeks: damage > 0 ? 1 : 0 };
}

/**
 * The update a type pick makes, read from an imported boat of that type.
 * HP starts full (so any sinking countdown stops); crew required follows the Crew property.
 * @param {string} type  the picked type name
 * @param {object} src   the imported boat's system data
 */
export function presetUpdate(type, src) {
  const hp = Number(src?.hp?.max ?? 0);
  const props = Object.fromEntries(PROPS.map((p) => [p, !!src?.properties?.[p]]));
  return {
    "system.boatType": type,
    "system.cost": Number(src?.cost ?? 0),
    "system.speed": Number(src?.speed ?? 0),
    "system.ac": Number(src?.ac ?? 0),
    "system.hp.max": hp,
    "system.hp.value": hp,
    "system.sinking.active": false,
    "system.sinking.roundsRemaining": 0,
    "system.gearSlots.max": Number(src?.gearSlots?.max ?? 0),
    "system.crew.required": props.crew ? CREW_PROPERTY_MIN : 0,
    "system.properties": props,
  };
}

/** True for a trebuchet by name (the only galleon-only weapon). */
export const isTrebuchet = (name) => /trebuchet/i.test(String(name ?? ""));

/**
 * Why a weapon can't be mounted, as an i18n key, or null when it can
 * (PGWR p.118: Weapons property, up to two, trebuchets on galleons only).
 */
export function mountRefusal({ weapons, mounted, boatType, itemName }) {
  if (!weapons) return "SDE.ship.refuse.noWeaponsProperty";
  if (mounted >= MAX_SIEGE_WEAPONS) return "SDE.ship.refuse.twoMounts";
  if (isTrebuchet(itemName) && String(boatType ?? "").toLowerCase() !== "galleon") return "SDE.ship.refuse.trebuchet";
  return null;
}

/** The siege flag with the legacy default (assembled and loaded) filled in. */
export function siegeFlag(flag) {
  return {
    assembled: flag?.assembled ?? true,
    loaded: flag?.loaded ?? true,
    operator: flag?.operator ?? "",
    pending: flag?.pending ?? null,
    reload: flag?.reload ?? null,
  };
}

/** A fresh drop: dismantled and empty, as it comes out of the hold. */
export const NEW_SIEGE_FLAG = Object.freeze({ assembled: false, loaded: false, operator: "", pending: null, reload: null });

/**
 * What a weapon can do right now.
 * @param {object} flag    the item's siege flag (raw)
 * @param {{id:string, round:number}|null} combat  the running combat, or null
 */
export function siegeState(flag, combat) {
  const f = siegeFlag(flag);
  let assembled = f.assembled;
  let roundsLeft = 0;
  if (f.pending) {
    const same = combat && combat.id === f.pending.combatId;
    // shortcut: a combat that ended mid-assembly counts as finished; it is a minute's work.
    if (!same || combat.round >= f.pending.round) assembled = !!f.pending.to;
    else roundsLeft = f.pending.round - combat.round;
  }
  const reloadedThisRound = !!(combat && f.reload
    && f.reload.combatId === combat.id && f.reload.round === combat.round);
  return {
    assembled,
    working: roundsLeft > 0,               // assembling or dismantling
    workingTo: roundsLeft > 0 ? !!f.pending.to : null,
    roundsLeft,
    loaded: f.loaded,
    reloadedThisRound,
    operator: f.operator,
  };
}

/**
 * Why Fire is refused, as an i18n key, or null when it can fire.
 * `moved`: the ship moved this combat round, so its siege weapons can't fire (PGWR p.118).
 */
export function fireRefusal(state, ammo, moved = false) {
  if (state.working || !state.assembled) return "SDE.ship.refuse.notAssembled";
  if (!state.operator) return "SDE.ship.refuse.noOperator";
  if (moved) return "SDE.ship.refuse.movedThisRound";
  if (state.reloadedThisRound) return "SDE.ship.refuse.reloadedThisRound";
  if (!state.loaded) return "SDE.ship.refuse.notLoaded";
  if (!(ammo > 0)) return "SDE.ship.refuse.noAmmo";
  return null;
}

/** Why Reload is refused, or null. */
export function reloadRefusal(state) {
  if (state.working || !state.assembled) return "SDE.ship.refuse.notAssembled";
  if (!state.operator) return "SDE.ship.refuse.noOperator";
  if (state.loaded) return "SDE.ship.refuse.alreadyLoaded";
  return null;
}

/**
 * The flag after Assemble / Dismantle: instant out of combat, 10 rounds in it.
 * A dismantled weapon is also unloaded.
 */
export function toggleAssembly(flag, combat) {
  const f = siegeFlag(flag);
  const now = siegeState(flag, combat);
  if (now.working) return { ...f };
  const to = !now.assembled;
  if (!combat) return { ...f, assembled: to, loaded: to ? f.loaded : false, pending: null };
  return { ...f, assembled: now.assembled, loaded: to ? f.loaded : false,
    pending: { to, combatId: combat.id, round: combat.round + SIEGE_ASSEMBLY_ROUNDS } };
}

/** The flag after firing: empty. A finished assembly is folded in. */
export function afterFire(flag, combat) {
  const s = siegeState(flag, combat);
  return { ...siegeFlag(flag), assembled: s.assembled, pending: null, loaded: false };
}

/** The flag after reloading: loaded, and in combat it can't fire this round. */
export function afterReload(flag, combat) {
  const s = siegeState(flag, combat);
  return { ...siegeFlag(flag), assembled: s.assembled, pending: null, loaded: true,
    reload: combat ? { combatId: combat.id, round: combat.round } : null };
}

/**
 * The damage formula: "d8" becomes "1d8", and Exploding adds Foundry's
 * recursive explode ("3d6x"), which rolls a max die again with no limit.
 */
export function damageFormula(die, exploding) {
  const base = /^\d/.test(String(die)) ? String(die) : `1${die}`;
  return exploding ? base.replace(/(\d+d\d+)(?!x)/gi, "$1x") : base;
}

/** True for the siege ammunition item (its name, or the weapons' ammo class). */
export function isSiegeAmmo(name, ammoClasses = []) {
  const n = String(name ?? "").trim().toLowerCase();
  if (!n) return false;
  if (ammoClasses.some((c) => String(c ?? "").trim().toLowerCase() === n)) return true;
  return /siege/.test(n) && /ammunition|ammo/.test(n);
}

/**
 * Gear slots the hold uses: cargo items, ammunition at 2 a piece, and each
 * dismantled mounted weapon at 30 (PGWR p.119).
 * @param {Array<{slots:number, quantity:number, ammo:boolean}>} cargo
 * @param {Array<{assembled:boolean}>} weapons
 */
export function holdSlots(cargo, weapons) {
  const items = cargo.reduce((s, c) => s + (c.ammo ? Math.max(0, c.quantity) * AMMO_SLOTS : c.slots), 0);
  const dismantled = weapons.filter((w) => !w.assembled).length * SIEGE_SLOTS;
  return items + dismantled;
}

// ── Phase 2: the ship in the fight, sinking, sailing (#603) ──────────────────

const OPEN_SEA = new Set(["ocean", "arctic_sea"]); // the open sea of PGWR p.118's Unseaworthy

/** True when `mark` ({combatId, round}) is this combat round. */
export const thisRound = (mark, combat) => !!(combat && mark && mark.combatId === combat.id && mark.round === combat.round);

/**
 * Is it the captain's turn? The ship acts on its captain's turn (PGWR p.118).
 * @param {Array<{uuid:string, role:string}>} roles   the boat's crew roles
 * @param {string[]} occupants                        the boat's occupants
 * @param {string[]} turnUuids                        the current combatant's actor uuids (synthetic and world)
 */
export function isCaptainTurn(roles, occupants, turnUuids) {
  const aboard = new Set(occupants ?? []);
  const captain = (roles ?? []).find((r) => r.role === "captain" && aboard.has(r.uuid))?.uuid;
  return !!captain && (turnUuids ?? []).includes(captain);
}

/**
 * Why Move is refused, as an i18n key, or null. In combat a boat moves near
 * on the captain's turn (PGWR p.118), once a round.
 */
export function moveRefusal({ combat, hasCaptain, captainTurn, moved, sunk, down = sunk }) {
  if (!combat) return "SDE.ship.refuse.notInCombat";
  if (sunk) return "SDE.ship.refuse.sunk";
  if (down) return "SDE.ship.refuse.zeroHpMove";
  if (!hasCaptain) return "SDE.ship.refuse.noCaptain";
  if (!captainTurn) return "SDE.ship.refuse.notCaptainTurn";
  if (moved) return "SDE.ship.refuse.alreadyMoved";
  return null;
}

/** How far the ship moves on the captain's turn: near, double near when Fast (PGWR p.118). */
export const moveFeet = (sys) => (sys?.properties?.fast ? 2 : 1) * NEAR_FEET;

/**
 * Does HP at 0 start the 1d4-round sinking (PGWR p.118)? Only when it isn't
 * already sinking or sunk.
 */
/** A hull at 0 HP (PGWR p.118): sinking, its countdown stopped, or sunk. Such a ship neither sails nor moves. */
export const hullDown = (sys) => Number(sys?.hp?.value ?? 0) <= 0;

export const startsSinking = (sys) => Number(sys?.hp?.value ?? 1) <= 0 && !sys?.sinking?.active;

/**
 * One combat round of sinking. `last` is the round it last counted, so a
 * round counts once and going back a round counts nothing. Null when nothing
 * is due; else the rounds left (0 = sunk) and the new mark.
 */
export function sinkingTick(sinking, last, combat) {
  if (!combat || !sinking?.active) return null;
  const left = Math.max(0, Number(sinking.roundsRemaining ?? 0));
  if (left <= 0) return null;
  if (last && last.combatId === combat.id && combat.round <= last.round) return null;
  return { roundsRemaining: left - 1, sunk: left - 1 === 0, mark: { combatId: combat.id, round: combat.round } };
}

/**
 * Why the ship can't sail a day, as an i18n key, or null: sunk, or short of
 * its 4+ trained crew when it has Crew (PGWR p.118).
 * @param {object} sys  the boat's system data, with `derived` prepared
 */
export function sailRefusal(sys) {
  if (shipState(sys).key === "sunk") return "SDE.ship.refuse.sunkSail";
  if (hullDown(sys)) return "SDE.ship.refuse.zeroHpSail";
  const need = Math.max(CREW_PROPERTY_MIN, Number(sys?.crew?.required ?? 0));
  if (sys?.properties?.crew && Number(sys?.derived?.crewAboard ?? 0) < need) return "SDE.ship.refuse.crewShort";
  return null;
}

/**
 * Unseaworthy (PGWR p.118): a cumulative 1:6 chance of sinking each time the
 * ship is caught in stormy weather on the open sea. Returns null when no roll
 * is due (not Unseaworthy, not stormy, not open sea, or this storm already
 * rolled), else the storm's count and the d6 result that sinks it (n or less).
 * @param {{unseaworthy:boolean, terrain:string, weather:{kind:string, until:number}|null,
 *   storms:{count:number, last:number}|null}} p
 */
export function unseaworthyCheck({ unseaworthy, terrain, weather, storms }) {
  if (!unseaworthy || weather?.kind !== "stormy" || !OPEN_SEA.has(terrain)) return null;
  // One storm is one weather roll: a storm of several days (core 1d4) holds one `until`.
  if (storms?.last != null && storms.last === weather.until) return null;
  const count = Math.max(0, Number(storms?.count ?? 0)) + 1;
  return { count, sinksOn: Math.min(6, count), storms: { count, last: weather.until } };
}

/**
 * Who a siege shot hurts, as indexes into `acs` (the targets' AC, first
 * target first). The attack is against the first target: a hit hurts it, and
 * with Blast every target too, since Blast damages everything in a near cube
 * around the point of impact (PGWR p.119) and the GM targets what stands there.
 */
export function hitsTargets(total, acs, blast) {
  if (!acs?.length || !(Number(total) >= Number(acs[0]))) return [];
  return blast ? acs.map((_, i) => i) : [0];
}
