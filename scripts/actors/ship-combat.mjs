/**
 * Shadowdark Enhancer — the ship in the fight (#603 Phase 2).
 *
 * Foundry glue for the rules in ship-rules.mjs (PGWR p.118):
 *   - the ship acts on its captain's turn: a chat line says so, and the sheet's
 *     Move (near, double near when Fast) works only then, once a round;
 *     a ship that moved can't fire its siege weapons that round;
 *   - at 0 HP the ship starts sinking (1d4 rounds) by itself, and each combat
 *     round counts it down with a chat line, until it is Sunk.
 * Automatic work runs on the active GM only.
 *
 * Flags on the Boat actor:
 *   shipMoved = { combatId, round, feet }  the round the ship last moved, and how far on the map
 *   sinkTick  = { combatId, round }  the round the sinking last counted
 */

import { MODULE_ID } from "../shared/module-id.mjs";
import { isActiveGM } from "../shared/gm-relay.mjs";
import { ABOARD_FLAG } from "../party/party-core.mjs";
import { Party } from "../party/party.mjs";
import { thisRound, isCaptainTurn, moveRefusal, moveFeet, startsSinking, sinkingTick, shipState, hullDown } from "./ship-rules.mjs";
import { mapMove } from "./ship-tokens-core.mjs";

const BOAT = `${MODULE_ID}.boat`;
const F = (key, data) => game.i18n.format(key, data);
const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));

/** The running combat as { id, round }, or null outside combat. */
export function currentCombat() {
  const c = game.combat;
  return c?.started ? { id: c.id, round: c.round } : null;
}

/** The current combatant's actor, as every uuid it can be named by (a token's synthetic actor and its world actor). */
function turnUuids(combat = game.combat) {
  const c = combat?.combatant;
  return [c?.actor?.uuid, c?.actorId ? `Actor.${c.actorId}` : null].filter(Boolean);
}

/** The boat's captain actor uuid, if one is aboard. */
const captainOf = (sys) => (sys.roles ?? []).find((r) => r.role === "captain" && (sys.occupants ?? []).includes(r.uuid))?.uuid ?? null;

/** Has the ship moved this combat round? */
export const shipMoved = (boat, combat = currentCombat()) => thisRound(boat.getFlag(MODULE_ID, "shipMoved"), combat);

/** Why the ship may not move now, as an i18n key, or null. `moved` overrides whether it already has. */
function moveRefusalNow(boat, { moved } = {}) {
  const combat = currentCombat();
  return moveRefusal({
    combat,
    sunk: shipState(boat.system).key === "sunk",
    down: hullDown(boat.system),
    hasCaptain: !!captainOf(boat.system),
    captainTurn: isCaptainTurn(boat.system.roles, boat.system.occupants, turnUuids()),
    moved: moved ?? shipMoved(boat, combat),
  });
}

/** Why Move is refused now, as an i18n key, or null. */
export const shipMoveRefusal = (boat) => moveRefusalNow(boat);

/** Move: the ship moves near (double near when Fast) on its captain's turn; its siege weapons can't fire this round. */
export async function moveShip(boat) {
  const why = shipMoveRefusal(boat);
  if (why) { ui.notifications?.warn(F(why, { name: boat.name })); return false; }
  await markMoved(boat, 0);
  return true;
}

/** The ship has moved this round, `feet` of it on the map; the chat line comes with the first of them. */
async function markMoved(boat, feet) {
  const combat = currentCombat();
  if (!combat) return;
  const already = shipMoved(boat, combat);
  await boat.setFlag(MODULE_ID, "shipMoved", { combatId: combat.id, round: combat.round, feet });
  if (already) return;
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor: boat }),
    content: `<p>${F(boat.system.properties?.fast ? "SDE.ship.chat.movesFast" : "SDE.ship.chat.moves", { name: esc(boat.name), feet: moveFeet(boat.system) })}</p>`,
    flags: { [MODULE_ID]: { vehicleRoll: true } },
  });
}

/**
 * The ship's token moved on the map (PGWR p.118), before it is saved: may it, and how many feet of its move are then
 * used. A ship outside a running fight on its scene goes where it likes. Undoing a move gives its feet back.
 * @returns {{ok:boolean, why?:string, left?:number, moved?:number, placed?:boolean}}
 */
export function shipMapMove(doc, { feet, undo = false }) {
  const boat = doc.actor;
  const combat = currentCombat();
  if (!combat || (game.combat.scene && game.combat.scene.id !== doc.parent?.id)) return { ok: true };
  const used = shipMoved(boat, combat) ? Number(boat.getFlag(MODULE_ID, "shipMoved")?.feet ?? 0) : 0;
  // Further than it has used: the GM's placing it is what is undone, and the ship's own move stands.
  if (undo) return feet > 0 && feet <= used ? { ok: true, moved: used - feet } : { ok: true };
  const limit = moveFeet(boat.system);
  return { ...mapMove({ why: moveRefusalNow(boat, { moved: false }), feet, used, limit, isGM: game.user.isGM }), left: Math.max(0, limit - used) };
}

/** That move is saved: the ship has used `feet` this round. None left used (an undone move) and it hasn't moved. */
export const recordMapMove = (boat, feet) => (feet > 0 ? markMoved(boat, feet) : boat.unsetFlag(MODULE_ID, "shipMoved"));

/** Sinking starts: 1d4 rounds (PGWR p.118). In combat the first round counts at the next round. */
export async function beginSinking(boat, combat = currentCombat()) {
  const roll = await new Roll("1d4").evaluate();
  await roll.toMessage({
    speaker: ChatMessage.getSpeaker({ actor: boat }),
    flavor: `<strong>${F("SDE.boat.chat.beginsToSink", { name: esc(boat.name) })}</strong><br>${F("SDE.boat.chat.sinksIn", { rounds: roll.total })}`,
    flags: { [MODULE_ID]: { vehicleRoll: true } },
  });
  await boat.update({
    "system.sinking.active": true,
    "system.sinking.roundsRemaining": roll.total,
    [`flags.${MODULE_ID}.sinkTick`]: combat ? { combatId: combat.id, round: combat.round } : null,
  });
}

/** One round of sinking, with its chat line; at 0 the ship is Sunk. `mark` records the combat round it counted. */
export async function advanceSinking(boat, mark = null) {
  const left = Math.max(0, Number(boat.system.sinking?.roundsRemaining ?? 0) - 1);
  await boat.update({ "system.sinking.roundsRemaining": left, ...(mark ? { [`flags.${MODULE_ID}.sinkTick`]: mark } : {}) });
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor: boat }),
    content: left > 0
      ? `<p>${F("SDE.ship.chat.sinkingRound", { name: esc(boat.name), rounds: left })}</p>`
      : `<p><strong>${F("SDE.boat.chat.fullySunk", { name: esc(boat.name) })}</strong></p>`,
    flags: { [MODULE_ID]: { vehicleRoll: true } },
  });
}

/**
 * The boats in this fight: one with a token on the combat's scene, one whose
 * occupants include a combatant, or one whose party aboard (#602) has a member
 * fighting. A ship token not linked to its actor is a ship of its own (its
 * HP, sinking and flags live on the token), so it counts as itself, and it
 * stands for its actor in this fight: one ship is never counted twice.
 */
function boatsInFight(combat) {
  const fighting = new Set(combat.combatants.contents.flatMap((c) => [c.actor?.uuid, c.actorId ? `Actor.${c.actorId}` : null]).filter(Boolean));
  // A roster that can't be read (the system's own "Party" type, a malformed legacy roster) is skipped, not fatal.
  const members = (p) => { try { return Party.members(p); } catch { return []; } };
  const viaParty = new Set(Party.list()
    .filter((p) => p.type !== "Party" && members(p).some((u) => fighting.has(u)))
    .map((p) => p.getFlag(MODULE_ID, ABOARD_FLAG)).filter(Boolean));
  const boats = new Map();
  const onScene = new Set();   // actor ids with a token here: that token is the ship in this fight
  for (const tok of combat.scene?.tokens?.contents ?? []) {
    if (tok.actor?.type !== BOAT) continue;
    boats.set(tok.actor.uuid, tok.actor);
    onScene.add(tok.actorId);
  }
  for (const a of game.actors.filter((x) => x.type === BOAT && !onScene.has(x.id)
    && (viaParty.has(x.uuid) || (x.system.occupants ?? []).some((u) => fighting.has(u))))) boats.set(a.uuid, a);
  return [...boats.values()];
}

async function onUpdateCombat(combat, changed, options) {
  if (!isActiveGM() || !combat.started || !("round" in changed || "turn" in changed)) return;
  const now = { id: combat.id, round: combat.round };
  const boats = boatsInFight(combat);
  // Sinking counts each new round, once (sinkingTick ignores a round already counted or a step back).
  if ("round" in changed) {
    for (const boat of boats) {
      const tick = sinkingTick(boat.system.sinking, boat.getFlag(MODULE_ID, "sinkTick"), now);
      if (tick) await advanceSinking(boat, tick.mark);
    }
  }
  // The ship acts on its captain's turn: say so (not again when the GM steps back to it).
  if (options?.direction === -1) return;
  const turn = turnUuids(combat);
  for (const boat of boats) {
    if (hullDown(boat.system) || !isCaptainTurn(boat.system.roles, boat.system.occupants, turn)) continue;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: boat }),
      content: `<p>${F("SDE.ship.chat.captainTurn", { name: esc(boat.name), captain: esc(combat.combatant?.name), feet: moveFeet(boat.system) })}</p>`,
      flags: { [MODULE_ID]: { vehicleRoll: true } },
    });
  }
}

/** Does this ship count its sinking down by itself in the running combat? */
export function shipInFight(boat, combat = game.combat) {
  return !!combat?.started && boatsInFight(combat).some((b) => b.uuid === boat.uuid);
}

/** HP brought to 0, by any means (the sheet, a siege hit, a macro), starts the sinking. */
async function onUpdateActor(actor, changes) {
  if (actor.type !== BOAT || !isActiveGM() || changes?.system?.hp?.value === undefined) return;
  if (startsSinking(actor.system)) await beginSinking(actor);
}

export function registerShipCombat() {
  Hooks.on("updateCombat", (combat, changed, options) => { onUpdateCombat(combat, changed, options).catch((err) => console.error(`${MODULE_ID} | ship combat`, err)); });
  Hooks.on("updateActor", (actor, changes) => { onUpdateActor(actor, changes).catch((err) => console.error(`${MODULE_ID} | ship sinking`, err)); });
}
