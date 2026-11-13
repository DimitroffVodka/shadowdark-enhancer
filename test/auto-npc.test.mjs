import { test } from "node:test";
import assert from "node:assert/strict";
import { attackRoutines, bestRoutine, gapFeet, nearest, overlaps, planStop, routineTally } from "../scripts/crawl-strip/auto-npc-core.mjs";

const sq = (col, row, size = 1) => ({ x: col * 100, y: row * 100, width: size * 100, height: size * 100 });
const feet = (a, b) => gapFeet(a, b, 100, 5);

test("distance is edge to edge: touching is close, a large creature reaches from its side", () => {
  assert.equal(feet(sq(0, 0), sq(1, 0)), 5);
  assert.equal(feet(sq(0, 0), sq(1, 1)), 5);
  assert.equal(feet(sq(0, 0), sq(6, 0)), 30);
  assert.equal(feet(sq(0, 0, 2), sq(2, 0)), 5);
  assert.equal(feet(sq(0, 0), sq(0, 0)), 5);
});

test("the nearest enemy is the target", () => {
  const far = { id: "far", rect: sq(8, 0) }, near = { id: "near", rect: sq(0, 3) };
  assert.equal(nearest(sq(0, 0), [far, near], 100, 5).id, "near");
  assert.equal(nearest(sq(0, 0), [], 100, 5), null);
});

const atk = (name, ranges = ["close"], num = 1) => ({ id: name, name, ranges, num });
const names = routines => routines.map(r => r.map(e => e.name));
const counts = routines => routines.map(r => r.map(e => `${e.count} ${e.name}`));

test("the ATK line's and / or groups the attacks into routines", () => {
  const scimitar = atk("Scimitar", ["close"], 3), bolt = atk("Fire Bolt", ["far"], 2);
  const efreeti = "<p>Towering. AC 15, HP 43, ATK 3 scimitar +8 (2d10) or 2 fire bolt (far) +5 (2d6), MV near (fly), S +5</p>";
  assert.deepEqual(names(attackRoutines([scimitar, bolt], efreeti)), [["Scimitar"], ["Fire Bolt"]]);
  const claw = atk("Claw", ["close"], 2), bite = atk("Bite"), tail = atk("Tail");
  assert.deepEqual(names(attackRoutines([claw, bite, tail], "ATK 2 claw +3 (1d6) and 1 bite +3 (1d8) or 1 tail +3 (1d10), MV near")),
    [["Claw", "Bite"], ["Tail"]]);
  assert.deepEqual(names(attackRoutines([bite, atk("Poison Bite")], "ATK 1 poison bite +2 (1d4) and 1 bite +2 (1d6), MV near")),
    [["Poison Bite", "Bite"]], "the longest name a clause holds is the one it means");
  const mage = attackRoutines([atk("Dagger")], "ATK 1 dagger +1 (1d4) or 2 spells +3, MV near");
  assert.deepEqual(counts(mage), [["1 Dagger"], ["2 spells"]]);
  assert.equal(mage[1][0].attack, null, "a spell has no attack item");
  const kraken = attackRoutines([atk("Tentacle", ["near"], 4), atk("Storm"), atk("Lightning Bolt")], "ATK 4 tentacle (near) +9 (2d12) or 1 storm or 1d4 lightning bolt, MV near (swim)");
  assert.deepEqual(counts(kraken), [["4 Tentacle"], ["1 Storm"], ["1d4 Lightning Bolt"]], "the book's count, which the item does not hold");
  assert.deepEqual(counts(attackRoutines([atk("Rend", ["close"], 4), atk("Fire Breath")], "ATK 4 rend +7 (2d8) and 1 fire breath, MV near")), [["4 Rend", "1 Fire Breath"]]);
  assert.deepEqual(names(attackRoutines([atk("Hit And Run", ["close"], 2)], "ATK 2 hit and run +4 (1d6), MV near")), [["Hit And Run"]]);
});

test("an attack the line does not name is a routine of its own", () => {
  const claw = atk("Claw"), whip = atk("Whip", ["near"]);
  assert.deepEqual(names(attackRoutines([claw, whip], "")), [["Claw"], ["Whip"]]);
  assert.deepEqual(names(attackRoutines([claw, whip], "ATK 1 claw +2 (1d6), MV near")), [["Claw"], ["Whip"]]);
  assert.equal(attackRoutines([claw, whip], "ATK 1 claw +2 (1d6), MV near")[1][0].assumed, true);
  assert.deepEqual(attackRoutines([], ""), []);
});

test("the routine that lands the most attacks from here is swung", () => {
  const scimitar = atk("Scimitar", ["close"], 3), bolt = atk("Fire Bolt", ["far"], 2);
  const efreeti = [[scimitar], [bolt]];
  assert.deepEqual(bestRoutine(efreeti, 5), { attacks: [scimitar], swings: 3, full: true });
  assert.deepEqual(bestRoutine(efreeti, 40), { attacks: [bolt], swings: 2, full: true });
  const club = atk("Club"), bow = atk("Shortbow", ["far"]);
  assert.equal(bestRoutine([[club], [bow]], 5).attacks[0], club, "a tie goes to the one listed first");
  const tentacle = atk("Tentacle", ["near"]), bite = atk("Bite");
  assert.deepEqual(bestRoutine([[tentacle, bite]], 30), { attacks: [tentacle], swings: 1, full: false }, "part of an 'and' line: worth closing in");
  assert.equal(bestRoutine([[club]], 10), null);
  assert.equal(bestRoutine([[atk("Bare", [])]], 5).full, true, "no listed range means close");
});

test("a walk stops where an attack first reaches, inside the move, never on a taken square", () => {
  const costs = [5, 10, 15, 20, 25, 30, 35];
  const base = { costs, budget: 30, reaches: () => false, free: () => true };
  assert.equal(planStop(base), 5, "nothing reaches: go as far as the move allows");
  assert.equal(planStop({ ...base, reaches: i => i >= 2 }), 2, "stop at the first square in reach");
  assert.equal(planStop({ ...base, free: i => i !== 5 }), 4, "the last square is taken: stop short");
  assert.equal(planStop({ ...base, reaches: i => i >= 2, free: i => i !== 2 }), 3, "the reaching square is taken: the next one");
  assert.equal(planStop({ ...base, budget: 0 }), -1);
  assert.equal(planStop({ ...base, free: () => false }), -1);
});

test("overlap is shared ground, not a shared edge", () => {
  assert.equal(overlaps(sq(0, 0), sq(1, 0)), false);
  assert.equal(overlaps(sq(0, 0, 2), sq(1, 1)), true);
});

test("the sheet's tally counts swings down and passes over the options not taken", () => {
  const claw = atk("Claw", ["close"], 2), bite = atk("Bite"), tail = atk("Tail"), bolt = atk("Lightning Bolt");
  const routines = attackRoutines([claw, bite, tail, bolt], "ATK 2 claw +3 (1d6) and 1 bite +3 (1d8) or 1 tail +3 (1d10) or 1d4 lightning bolt, MV near");
  const view = used => routineTally(routines, a => used[a.name] ?? 0).map(r => `${r.passed ? "passed " : ""}${r.entries.map(e => `${e.left}${e.done ? "!" : ""} ${e.name}`).join(" + ")}`);
  assert.deepEqual(view({}), ["2 Claw + 1 Bite", "1 Tail", "null Lightning Bolt"], "nothing swung: nothing passed, dice have no number");
  assert.deepEqual(view({ Claw: 1 }), ["1 Claw + 1 Bite", "passed 1 Tail", "passed null Lightning Bolt"]);
  assert.deepEqual(view({ Claw: 3, Bite: 1 }), ["0! Claw + 0! Bite", "passed 1 Tail", "passed null Lightning Bolt"], "an extra swing does not go negative");
  assert.deepEqual(view({ "Lightning Bolt": 2 })[2], "null Lightning Bolt", "a dice count is never spent");
  const mage = routineTally(attackRoutines([], "ATK 2 spells +3, MV near"), () => 0);
  assert.deepEqual([mage[0].entries[0].left, mage[0].entries[0].done], [2, false], "a spell has no item and is never counted");
});
