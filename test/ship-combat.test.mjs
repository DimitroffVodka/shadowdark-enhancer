import test from "node:test";
import assert from "node:assert/strict";

// #603 Phase 2: the ship-combat hooks, driven as Foundry calls them on the active GM.

const hooks = {};
const chat = [];
globalThis.Hooks = { on: (n, f) => { (hooks[n] ??= []).push(f); }, callAll() {} };
globalThis.foundry = { utils: { escapeHTML: (s) => String(s) } };
globalThis.ChatMessage = { create: async (d) => { chat.push(d.content); }, getSpeaker: () => ({}) };
const actors = [];
actors.contents = actors;
actors.get = (id) => actors.find((a) => a.id === id);
globalThis.game = { user: { isGM: true, id: "gm" }, users: { activeGM: { id: "gm" } }, actors, i18n: { format: (k) => k, localize: (k) => k } };

const { registerShipCombat, shipInFight } = await import("../scripts/actors/ship-combat.mjs");
registerShipCombat();
const settle = () => new Promise((r) => setTimeout(r, 20));
const fire = async (combat, changed, options = {}) => { for (const f of hooks.updateCombat) f(combat, changed, options); await settle(); };

/** A boat, sinking `left` rounds, with `occupants` aboard and a captain. */
function boat(id, { left = 3, occupants = [], captain = null } = {}) {
  return {
    type: "shadowdark-enhancer.boat", name: id, uuid: `Actor.${id}`, id, flags: {},
    getFlag(_m, k) { return this.flags[k]; },
    system: { hp: { value: left ? 0 : 10, max: 10 }, sinking: { active: !!left, roundsRemaining: left }, occupants,
      roles: captain ? [{ uuid: captain, role: "captain" }] : [], properties: {} },
    async update(u) {
      if ("system.sinking.roundsRemaining" in u) this.system.sinking.roundsRemaining = u["system.sinking.roundsRemaining"];
      if (`flags.shadowdark-enhancer.sinkTick` in u) this.flags.sinkTick = u["flags.shadowdark-enhancer.sinkTick"];
    },
  };
}
const combatOf = ({ round = 2, fighters = [], tokens = [], current = null } = {}) => ({
  id: "c1", started: true, round, combatant: current,
  combatants: { contents: fighters.map((uuid) => ({ actor: { uuid }, actorId: uuid.split(".").at(-1) })) },
  scene: { tokens: { contents: tokens } },
});
const reset = (...list) => { actors.length = 0; actors.push(...list); chat.length = 0; };

test("a party roster that can't be read (a 'Party' type actor) doesn't stop the sinking countdown", async () => {
  const gull = boat("gull", { occupants: ["Actor.pc"] });
  reset(gull, { type: "Player", uuid: "Actor.pc", id: "pc", flags: {} },
    { type: "Party", uuid: "Actor.p", id: "p", flags: {}, testUserPermission: () => true });
  await fire(combatOf({ fighters: ["Actor.pc"] }), { round: 2 });
  assert.equal(gull.system.sinking.roundsRemaining, 2);
  assert.deepEqual(chat, ["<p>SDE.ship.chat.sinkingRound</p>"]);
});

test("an unlinked ship token on the combat's scene sinks as itself; its world actor is untouched", async () => {
  const world = boat("raider", { left: 0 });
  const onToken = boat("raider", { left: 2 });
  onToken.uuid = "Scene.s.Token.t.Actor.raider";
  reset(world);
  const combat = combatOf({ tokens: [{ actor: onToken }] });
  await fire(combat, { round: 2 });
  assert.equal(onToken.system.sinking.roundsRemaining, 1, "the token's ship counted");
  assert.equal(world.system.sinking.active, false, "the world actor is another ship");
  assert.equal(shipInFight(onToken, combat), true);
  assert.equal(shipInFight(world, combat), false, "not on the scene, nobody aboard fighting: the sheet keeps Next round");
});

test("the captain's line comes on the captain's turn, not again when the GM steps back to it", async () => {
  const gull = boat("gull", { left: 0, occupants: ["Actor.cap"], captain: "Actor.cap" });
  reset(gull);
  const combat = combatOf({ fighters: ["Actor.cap"], current: { actor: { uuid: "Actor.cap" }, actorId: "cap", name: "Cap" } });
  await fire(combat, { turn: 1 }, { direction: 1 });
  assert.deepEqual(chat, ["<p>SDE.ship.chat.captainTurn</p>"]);
  await fire(combat, { turn: 1 }, { direction: -1 });
  assert.equal(chat.length, 1);
});

test("the party's own ship, made before linked tokens, with its token on the fight scene is one ship, not two", async () => {
  // An unlinked token of a ship that is also in the fight by its crew: the token stands for the ship.
  const world = boat("wand", { left: 0, occupants: ["Actor.cap"], captain: "Actor.cap" });
  const onToken = boat("wand", { left: 0, occupants: ["Actor.cap"], captain: "Actor.cap" });
  onToken.uuid = "Scene.s.Token.t.Actor.wand";
  reset(world);
  const combat = combatOf({ fighters: ["Actor.cap"], tokens: [{ actor: onToken, actorId: "wand" }],
    current: { actor: { uuid: "Actor.cap" }, actorId: "cap", name: "Cap" } });
  await fire(combat, { turn: 0 }, { direction: 1 });
  assert.equal(chat.length, 1, "one captain's line");
  assert.equal(shipInFight(onToken, combat), true, "the token on the scene is the ship in this fight");
  assert.equal(shipInFight(world, combat), false);
});
