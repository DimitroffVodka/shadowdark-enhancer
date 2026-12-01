import test from "node:test";
import assert from "node:assert/strict";
import {
  thisRound, isCaptainTurn, moveRefusal, moveFeet, fireRefusal, siegeState, startsSinking, sinkingTick,
  sailRefusal, unseaworthyCheck, hitsTargets,
} from "../scripts/actors/ship-rules.mjs";

// #603 Phase 2: the ship in the fight (PGWR pp.118-119).

const roles = [{ uuid: "Actor.cap", role: "captain" }, { uuid: "Actor.gun", role: "gunner" }];
const occupants = ["Actor.cap", "Actor.gun"];

test("isCaptainTurn: the ship acts on its captain's turn, a captain no longer aboard doesn't count", () => {
  assert.equal(isCaptainTurn(roles, occupants, ["Scene.s.Token.t.Actor.cap", "Actor.cap"]), true);
  assert.equal(isCaptainTurn(roles, occupants, ["Actor.gun"]), false);
  assert.equal(isCaptainTurn(roles, ["Actor.gun"], ["Actor.cap"]), false);
  assert.equal(isCaptainTurn([], occupants, ["Actor.cap"]), false);
});

test("moveRefusal: in combat, on the captain's turn, once a round", () => {
  const ok = { combat: { id: "c", round: 2 }, hasCaptain: true, captainTurn: true, moved: false, sunk: false };
  assert.equal(moveRefusal(ok), null);
  assert.equal(moveRefusal({ ...ok, combat: null }), "SDE.ship.refuse.notInCombat");
  assert.equal(moveRefusal({ ...ok, sunk: true }), "SDE.ship.refuse.sunk");
  assert.equal(moveRefusal({ ...ok, down: true }), "SDE.ship.refuse.zeroHpMove", "at 0 HP and sinking, the ship doesn't move");
  assert.equal(moveRefusal({ ...ok, hasCaptain: false }), "SDE.ship.refuse.noCaptain");
  assert.equal(moveRefusal({ ...ok, captainTurn: false }), "SDE.ship.refuse.notCaptainTurn");
  assert.equal(moveRefusal({ ...ok, moved: true }), "SDE.ship.refuse.alreadyMoved");
});

test("moveFeet: near, double near when Fast", () => {
  assert.equal(moveFeet({ properties: { fast: false } }), 30);
  assert.equal(moveFeet({ properties: { fast: true } }), 60);
});

test("a ship that moved this round can't fire; the next round it can", () => {
  const moved = { combatId: "c", round: 3 };
  const ready = siegeState({ assembled: true, loaded: true, operator: "Actor.gun" }, { id: "c", round: 3 });
  assert.equal(thisRound(moved, { id: "c", round: 3 }), true);
  assert.equal(fireRefusal(ready, 2, thisRound(moved, { id: "c", round: 3 })), "SDE.ship.refuse.movedThisRound");
  assert.equal(thisRound(moved, { id: "c", round: 4 }), false);
  assert.equal(thisRound(moved, { id: "other", round: 3 }), false);
  assert.equal(thisRound(moved, null), false);
  assert.equal(fireRefusal(ready, 2, false), null);
});

test("startsSinking: 0 HP starts it, unless it is already sinking or sunk", () => {
  assert.equal(startsSinking({ hp: { value: 0 }, sinking: { active: false } }), true);
  assert.equal(startsSinking({ hp: { value: -3 }, sinking: { active: false } }), true);
  assert.equal(startsSinking({ hp: { value: 1 }, sinking: { active: false } }), false);
  assert.equal(startsSinking({ hp: { value: 0 }, sinking: { active: true, roundsRemaining: 2 } }), false);
});

test("sinkingTick: one count a round, none for the same round or a step back, then sunk", () => {
  const c = (round) => ({ id: "c", round });
  let sinking = { active: true, roundsRemaining: 2 };
  let last = { combatId: "c", round: 1 };          // started in round 1
  assert.equal(sinkingTick(sinking, last, c(1)), null);
  const t2 = sinkingTick(sinking, last, c(2));
  assert.deepEqual(t2, { roundsRemaining: 1, sunk: false, mark: { combatId: "c", round: 2 } });
  sinking = { active: true, roundsRemaining: 1 }; last = t2.mark;
  assert.equal(sinkingTick(sinking, last, c(2)), null);
  assert.equal(sinkingTick(sinking, last, c(1)), null);
  const t3 = sinkingTick(sinking, last, c(3));
  assert.equal(t3.sunk, true);
  assert.equal(t3.roundsRemaining, 0);
  assert.equal(sinkingTick({ active: true, roundsRemaining: 0 }, t3.mark, c(4)), null);
  assert.equal(sinkingTick({ active: false, roundsRemaining: 0 }, null, c(4)), null);
  assert.equal(sinkingTick(sinking, null, null), null);
  // Started outside combat: the first round of a fight counts.
  assert.equal(sinkingTick({ active: true, roundsRemaining: 3 }, null, c(1)).roundsRemaining, 2);
});

test("sailRefusal: Crew needs 4+ trained crew aboard, a sunk ship never sails", () => {
  const galleon = (crewAboard, extra = {}) => ({ hp: { value: 80, max: 80 }, properties: { crew: true }, crew: { required: 4 }, derived: { crewAboard }, ...extra });
  assert.equal(sailRefusal(galleon(0)), "SDE.ship.refuse.crewShort");
  assert.equal(sailRefusal(galleon(3)), "SDE.ship.refuse.crewShort");
  assert.equal(sailRefusal(galleon(4)), null);
  assert.equal(sailRefusal({ ...galleon(4), crew: { required: 6 } }), "SDE.ship.refuse.crewShort");
  assert.equal(sailRefusal({ ...galleon(0), properties: { crew: false } }), null);
  assert.equal(sailRefusal(galleon(10, { hp: { value: 0, max: 80 }, sinking: { active: true, roundsRemaining: 0 } })), "SDE.ship.refuse.sunkSail");
  // At 0 HP and still counting down, or with the countdown stopped, the hull is down: no sailing either.
  assert.equal(sailRefusal(galleon(10, { hp: { value: 0, max: 80 }, sinking: { active: true, roundsRemaining: 2 } })), "SDE.ship.refuse.zeroHpSail");
  assert.equal(sailRefusal(galleon(10, { hp: { value: 0, max: 80 }, sinking: { active: false, roundsRemaining: 0 } })), "SDE.ship.refuse.zeroHpSail");
});

test("unseaworthyCheck: a storm on the open sea rolls a cumulative 1:6, once per storm", () => {
  const storm = { kind: "stormy", until: 1000 };
  const first = unseaworthyCheck({ unseaworthy: true, terrain: "ocean", weather: storm, storms: null });
  assert.deepEqual(first, { count: 1, sinksOn: 1, storms: { count: 1, last: 1000 } });
  assert.equal(unseaworthyCheck({ unseaworthy: true, terrain: "ocean", weather: storm, storms: first.storms }), null);
  const second = unseaworthyCheck({ unseaworthy: true, terrain: "arctic_sea", weather: { kind: "stormy", until: 2000 }, storms: first.storms });
  assert.equal(second.sinksOn, 2);
  assert.equal(unseaworthyCheck({ unseaworthy: true, terrain: "ocean", weather: storm, storms: { count: 8, last: 0 } }).sinksOn, 6);
  assert.equal(unseaworthyCheck({ unseaworthy: true, terrain: "lake", weather: storm, storms: null }), null);
  assert.equal(unseaworthyCheck({ unseaworthy: true, terrain: "ocean", weather: { kind: "fair", until: 1 }, storms: null }), null);
  assert.equal(unseaworthyCheck({ unseaworthy: true, terrain: "ocean", weather: null, storms: null }), null);
  assert.equal(unseaworthyCheck({ unseaworthy: false, terrain: "ocean", weather: storm, storms: null }), null);
});

test("hitsTargets: the first target's AC decides; Blast hurts every target", () => {
  assert.deepEqual(hitsTargets(15, [15, 10], false), [0]);
  assert.deepEqual(hitsTargets(14, [15, 10], false), []);
  assert.deepEqual(hitsTargets(15, [15, 20], true), [0, 1]);
  assert.deepEqual(hitsTargets(14, [15, 10], true), []);
  assert.deepEqual(hitsTargets(20, [], true), []);
});
