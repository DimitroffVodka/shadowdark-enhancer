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

/** Why Fire is refused, as an i18n key, or null when it can fire. */
export function fireRefusal(state, ammo) {
  if (state.working || !state.assembled) return "SDE.ship.refuse.notAssembled";
  if (!state.operator) return "SDE.ship.refuse.noOperator";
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
