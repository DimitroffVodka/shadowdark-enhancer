import test from "node:test";
import assert from "node:assert/strict";

// overland.mjs pulls in crawl-state.mjs, which touches Foundry classes at load.
const deep = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => "" : (k === "prototype" ? {} : deep)),
  construct: () => deep, apply: () => deep,
});
const stored = {};
const { gregorian, at } = await import("./gregorian-calendar.mjs");
// Dice: each Roll takes the next queued total and remembers its formula.
const dice = [];
const rolled = [];
class Roll {
  constructor(formula) { this.formula = formula; }
  async evaluate() {
    rolled.push(this.formula);
    // "4d12": the check hours, one queued value per die (none queued: no dice).
    const n = Number(/^(\d+)d12$/.exec(this.formula)?.[1] ?? 0);
    if (n) {
      const results = dice.splice(0, n).map((result) => ({ result }));
      this.dice = [{ results }];
      this.total = results.reduce((sum, r) => sum + r.result, 0);
    } else this.total = dice.shift();
    return this;
  }
  async toMessage(data) { cards.push({ ...data, rolls: [this] }); }
}
const cards = [];
const owner = (userId) => ({ testUserPermission: (u) => u.id === userId });
// Stat checks (forage INT, the underground CHA) take the next queued result;
// none queued is a failure. No player is connected, so the GM's client rolls.
const statResults = [];
const statRolls = [];
const character = (id, name, userId) => ({
  id, name, type: "Player", ...owner(userId), items: [], created: [], flags: {},
  async update(data) { for (const [key, value] of Object.entries(data)) { const parts = key.split("."); let target = this; for (const p of parts.slice(0, -1)) target = target[p] ??= {}; target[parts.at(-1)] = value; } },
  system: { rollStatCheck: async (ability, opts) => { statRolls.push({ id, ability, dc: opts?.mainRoll?.dc }); return statResults.shift() ?? { success: false }; } },
  async createEmbeddedDocuments(type, data) { this.created.push(...data); },
});
/** A Rations stack on an actor, as the system's gear item keeps it. */
const rations = (actor, quantity) => {
  const item = {
    name: "Rations", system: { quantity },
    async update(changes) { this.system.quantity = changes["system.quantity"]; },
    async delete() { actor.items.splice(actor.items.indexOf(item), 1); },
  };
  actor.items.push(item);
  return item;
};
const actors = { mine: character("mine", "Mine", "player1"), theirs: character("theirs", "Theirs", "player2") };
/** Shadowdark Extras' party actor, and the travel token standing for it, for the tests with Extras. */
const party = { id: "party", uuid: "Actor.party" };
const partyUuids = (uuid) => ({ "Scene.s.Token.party": { actor: party }, [party.uuid]: party })[uuid] ?? null;
Object.assign(globalThis, {
  _replace: value => value,
  foundry: deep, CONFIG: { queries: {} }, Hooks: { on() {}, once() {}, callAll() {} }, ui: { notifications: { warn() {} } },
  Roll, ChatMessage: { create: async (data) => { cards.push(data); }, getWhisperRecipients: () => [{ id: "gm" }], getSpeaker: () => ({}) },
  game: {
    user: { id: "gm", isGM: true },
    users: { activeGM: { id: "gm" }, filter: () => [] },
    packs: { get: () => null },
    actors: { get: (id) => actors[id] ?? null, filter: () => [] },
    settings: {
      get: (ns, key) => stored[key],
      set: async (ns, key, value) => { stored[key] = value; },
    },
    socket: { emit() {}, on() {} },
    time: {
      worldTime: at(1301, 6, 21, 12), calendar: gregorian, advanced: [], options: [],
      async advance(dt, options) { this.advanced.push(dt); this.options.push(options); this.worldTime += dt; },
    },
    i18n: { localize: (k) => k, format: (k) => k },
    modules: { get: () => null },
  },
});
const { moveSteps, slowWalk, applyAction, registerOverland, overlandState, weatherNow, recordMove, advanceTravel, undergroundCheck, dawnWeather, checkNow, makeCamp, askDay, travelBlocked } = await import("../scripts/overland/overland.mjs");
const { BOAT_TYPE } = await import("../scripts/actors/register-actors.mjs");
const { CrawlState } = await import("../scripts/crawl-strip/crawl-state.mjs");

function travelling(members) {
  for (const a of Object.values(actors)) a.flags = {};
  stored.overlandState = { members, foraged: [], day: 0 };
  registerOverland();
  CrawlState._state = { ...CrawlState._state, mode: "overland" };
}

test("a player forages for their own travelling character", async () => {
  travelling(["mine", "theirs"]);
  const res = await applyAction({ action: "forage", actorId: "mine" }, { id: "player1", isGM: false });
  assert.equal(res.ok, true);
  assert.deepEqual(stored.overlandState.foraged, ["mine"]);
});

test("a forged forage for someone else's character is refused, and nothing is written", async () => {
  travelling(["mine", "theirs"]);
  const res = await applyAction({ action: "forage", actorId: "theirs" }, { id: "player1", isGM: false });
  assert.equal(res.ok, false);
  assert.deepEqual(stored.overlandState.foraged, []);
});

test("a player cannot start or end travel", async () => {
  travelling(["mine"]);
  for (const action of ["start", "end"]) {
    const res = await applyAction({ action, tokenUuid: "Scene.s.Token.t" }, { id: "player1", isGM: false });
    assert.equal(res.ok, false, action);
  }
});

test("a non-primary GM's client refuses to do the work", async () => {
  travelling(["mine"]);
  globalThis.game.users.activeGM = { id: "other-gm" };
  const res = await applyAction({ action: "forage", actorId: "mine" }, { id: "player1", isGM: false });
  globalThis.game.users.activeGM = { id: "gm" };
  assert.equal(res.ok, false);
  assert.deepEqual(stored.overlandState.foraged, []);
});

// ── Weather (#230) ────────────────────────────────────────────────────────────

function weatherWorld(rule = "western") {
  stored.overlandState = {};
  // Filled, so a storm here posts the weather card and nothing else: the "isn't set" notices are rules-data-step.test.mjs's.
  stored.rulesData = { terrain: { forest: { type: "normal", cost: 1 } }, climate: [{ region: "X", summer: { label: "Warm" } }] };
  stored.overlandWeatherRule = rule;
  // The encounter checks' settings (#257): unset is the book's, 1 in 6, two and two.
  for (const k of ["overlandEncounterChance", "overlandEncounterDay", "overlandEncounterNight"]) delete stored[k];
  registerOverland();
  globalThis.game.time.worldTime = at(1301, 6, 21, 12);
  dice.length = rolled.length = cards.length = 0;
}
const gm = { id: "gm", isGM: true };

test("the GM rolls the weather: stored, one card, and it holds until the next dawn", async () => {
  weatherWorld();
  dice.push(6);
  const res = await applyAction({ action: "weather" }, gm);
  assert.equal(res.ok, true);
  assert.equal(res.rolled, true);
  assert.equal(res.weather.kind, "excellent");
  assert.deepEqual(stored.overlandState.weather, res.weather);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].rolls.length, 1, "the dice go with the card");
  assert.ok(res.weather.until > at(1301, 6, 22) && res.weather.until < at(1301, 6, 22, 6), "tomorrow's sunrise");

  // Pressed again today: nothing rolled, nothing posted.
  const again = await applyAction({ action: "weather" }, gm);
  assert.equal(again.rolled, false);
  assert.deepEqual(again.weather, res.weather);
  assert.equal(cards.length, 1);

  // It shows until the dawn, then it's over.
  assert.equal(weatherNow(), "excellent");
  globalThis.game.time.worldTime = res.weather.until;
  assert.equal(weatherNow(), null, "at the dawn it no longer holds");

  // The next day's roll has advantage.
  dice.push(2);
  const next = await applyAction({ action: "weather" }, gm);
  assert.deepEqual(rolled, ["1d6", "2d6kh"]);
  assert.equal(next.weather.kind, "fair");
  assert.equal(next.weather.advantage, true);
});

test("a reroll rolls even while today's weather holds", async () => {
  weatherWorld();
  dice.push(1, 5);
  await applyAction({ action: "weather" }, gm);
  const res = await applyAction({ action: "weather", reroll: true }, gm);
  assert.equal(res.rolled, true);
  assert.equal(res.weather.kind, "fair");
  assert.equal(cards.length, 2);
});

test("core rule: a 1 rolls 1d4 for the storm's days", async () => {
  weatherWorld("core");
  dice.push(1, 3);
  const res = await applyAction({ action: "weather" }, gm);
  assert.deepEqual(rolled, ["1d6", "1d4"]);
  assert.equal(res.weather.days, 3);
  assert.equal(cards[0].rolls.length, 2);
  assert.ok(res.weather.until > at(1301, 6, 24) && res.weather.until < at(1301, 6, 24, 6), "the third dawn");
});

test("a player cannot roll the weather, and nothing is rolled or written", async () => {
  weatherWorld();
  dice.push(6);
  const res = await applyAction({ action: "weather" }, { id: "player1", isGM: false });
  assert.equal(res.ok, false);
  assert.equal(rolled.length, 0);
  assert.equal(stored.overlandState.weather ?? null, null);
});

// ── The travel day and moves (#231) ───────────────────────────────────────────

// Made-up rules figures (no book data in fixtures): walking 5 hexes a day.
function travellingDay() {
  weatherWorld();
  CrawlState._state = { ...CrawlState._state, mode: "overland" };
  globalThis.game.shadowdarkEnhancer = { rules: { hexesPerDay: (m) => ({ walking: 5 })[m] ?? null } };
  globalThis.game.time.advanced.length = 0;
  globalThis.game.time.options.length = 0;
}

test("the GM starts a travel day: the weather first, then the budget and the rate, and one line each", async () => {
  travellingDay();
  dice.push(3);
  const res = await applyAction({ action: "startDay", method: "walking", pushed: false }, gm);
  assert.equal(res.ok, true);
  const s = stored.overlandState;
  assert.equal(s.weather.kind, "fair", "the weather was rolled");
  assert.equal(s.day, globalThis.game.time.worldTime);
  assert.equal(s.budget, 5);
  assert.equal(s.pointSeconds, 8 * 3600 / 5);
  assert.equal(cards.length, 2, "the weather card and the day's line");

  // A second day the same morning keeps the weather, which still holds.
  await applyAction({ action: "startDay", method: "walking", pushed: true }, gm);
  assert.equal(stored.overlandState.weather.kind, "fair");
  assert.equal(rolled.filter((f) => f === "1d6").length, 1, "no second weather roll");
  assert.equal(stored.overlandState.budget, 7, "pushed: half again, rounded down");
  assert.equal(cards.length, 3, "only the day's line");
});

test("a travel day aboard a ship takes its speed; sailing is refused to a party that isn't aboard (#602)", async () => {
  travellingDay();
  const boat = { uuid: "Actor.boat", type: BOAT_TYPE, name: "Gull", system: { speed: 3, hp: { value: 4, max: 4 } } };
  const crew = { id: "crew", type: "NPC", flags: { "shadowdark-enhancer": { party: true, aboard: null } }, getFlag(_m, k) { return this.flags["shadowdark-enhancer"][k]; } };
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.crew" };
  registerOverland();
  globalThis.fromUuidSync = (uuid) => ({ "Actor.boat": boat, "Scene.s.Token.crew": { actor: crew } })[uuid] ?? null;
  dice.push(3);
  const refused = await applyAction({ action: "startDay", method: "sailing", boatUuid: "Actor.boat" }, gm);
  assert.equal(refused.ok, false, "naming a ship doesn't put anyone aboard it");
  assert.equal(stored.overlandState.day ?? null, null);
  crew.flags["shadowdark-enhancer"].aboard = "Actor.boat";
  await applyAction({ action: "startDay", method: "walking" }, gm);
  assert.equal(stored.overlandState.method, "sailing", "aboard, the party sails whatever the dialog said");
  assert.equal(stored.overlandState.budget, 3);
  assert.equal(stored.overlandState.boatUuid, "Actor.boat");
});

test("a ship with Crew short of 4 trained crew can't start a day; an Unseaworthy ship rolls when a storm starts at sea (#603)", async () => {
  travellingDay();
  const flags = {}, updates = [];
  const boat = {
    uuid: "Actor.boat", type: BOAT_TYPE, name: "Raft",
    system: { speed: 2, hp: { value: 10, max: 10 }, sinking: { active: false, roundsRemaining: 0 }, crew: { required: 4 },
      properties: { crew: true, unseaworthy: true }, derived: { crewAboard: 3 } },
    getFlag: (_m, k) => flags[k], setFlag: async (_m, k, v) => { flags[k] = v; }, update: async (u) => { updates.push(u); },
  };
  const crew = { id: "crew", type: "NPC", flags: { "shadowdark-enhancer": { party: true, aboard: "Actor.boat" } }, getFlag(_m, k) { return this.flags["shadowdark-enhancer"][k]; } };
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.crew", hex: { num: 1, terrain: "ocean", features: [] } };
  registerOverland();
  globalThis.fromUuidSync = (uuid) => ({ "Actor.boat": boat, "Scene.s.Token.crew": { actor: crew } })[uuid] ?? null;
  const short = await applyAction({ action: "startDay" }, gm);
  assert.equal(short.ok, false);
  assert.equal(short.error, "SDE.ship.refuse.crewShort");
  assert.equal(stored.overlandState.day ?? null, null, "no day opens");
  assert.equal(rolled.length, 0, "refused before the weather");

  // Crewed: a storm (western 1) on the ocean rolls 1 in 6 for the first storm; a 2 holds.
  boat.system.derived.crewAboard = 4;
  dice.push(1, 2);
  assert.equal((await applyAction({ action: "startDay" }, gm)).ok, true);
  assert.deepEqual(rolled.slice(0, 2), ["1d6", "1d6"], "the weather, then the storm's sinking chance");
  assert.deepEqual(flags.storms, { count: 1, last: stored.overlandState.weather.until });
  assert.equal(updates.length, 0, "it rides out the storm");
});

test("a travel day is refused to a player, when nobody travels, and without a hexes-per-day figure", async () => {
  travellingDay();
  assert.equal((await applyAction({ action: "startDay", method: "walking" }, { id: "player1", isGM: false })).ok, false);
  assert.equal((await applyAction({ action: "startDay", method: "mounted" }, gm)).ok, false, "no figure for mounted");
  CrawlState._state = { ...CrawlState._state, mode: "off" };
  assert.equal((await applyAction({ action: "startDay", method: "walking" }, gm)).ok, false, "not travelling");
  assert.equal(stored.overlandState.day ?? null, null);
});

test("the active GM spends a move, records the hex and moves the clock at the day's rate", async () => {
  travellingDay();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const hex = { num: 7, terrain: "forest", features: [] };
  const ok = await recordMove({ parent: null }, { x: 0, y: 0 }, { x: 100, y: 0 }, { cost: 3, blocked: null, steps: [{ hex }] });
  assert.equal(ok, true);
  assert.equal(stored.overlandState.spent, 3);
  assert.equal(stored.overlandState.hex.num, 7);
  assert.deepEqual(globalThis.game.time.advanced, [3 * 8 * 3600 / 5], "3 points at 8 hours over 5");
});

test("a move of a token drawn on this screen runs the clock in slices over its walk", async () => {
  travellingDay();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const started = performance.now();
  const ok = await recordMove({ parent: null, object: {} }, { x: 0, y: 0 }, { x: 100, y: 0 }, { cost: 1, blocked: null, steps: [{ hex: { num: 7 } }] });
  const took = performance.now() - started;
  const { advanced } = globalThis.game.time;
  assert.equal(ok, true);
  assert.equal(advanced.length, 10, "one hex is 1.5 s less the chain lead, a slice every 150 ms");
  assert.equal(advanced.reduce((sum, dt) => sum + dt, 0), 8 * 3600 / 5, "the whole hex, 1.6 hours");
  assert.ok(globalThis.game.time.options.every((o) => o?.["shadowdark-enhancer"]?.paceMs === 150), "each slice tells the sky its pace");
  assert.ok(took >= 1300 && took < 2400, `it took the walk's time, ${Math.round(took)} ms`);
});

test("the mover's client stretches the walk to the clock's time, and leaves a move that asked for its own animation", () => {
  const configured = [];
  const Token = { _configureAnimationMovementSpeed: (...args) => configured.push(args) };
  const saved = globalThis.foundry;
  globalThis.foundry = { canvas: { placeables: { Token } } };
  try {
    const move = { origin: { x: 0, y: 0 }, passed: { waypoints: [{ x: 1 }] }, pending: { waypoints: [{ x: 2 }] } };
    const doc = { id: "t" };
    const options = {};
    slowWalk(doc, move, options, { cost: 2, steps: [{}] });
    assert.deepEqual(options.animation, { duration: 2600 });
    assert.deepEqual(configured[0].slice(0, 3), [options, move.origin, [{ x: 1 }, { x: 2 }]], "core turns the duration into a speed over the whole path");
    const own = { animation: { duration: 0 } };
    slowWalk(doc, move, own, { cost: 2, steps: [{}] });
    assert.deepEqual(own.animation, { duration: 0 }, "a move that asked for none is instant");
    const free = {};
    slowWalk(doc, move, free, { cost: 0, steps: [{ displace: true }] });
    assert.equal(free.animation, undefined, "a free move keeps core's speed");
    assert.equal(configured.length, 1);
  } finally {
    globalThis.foundry = saved;
  }
});

test("a move the day can no longer pay for sends the token back, spends nothing and leaves the clock", async () => {
  travellingDay();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const updates = [];
  const doc = { id: "t", parent: null, update: async (...args) => { updates.push(args); } };
  const ok = await recordMove(doc, { x: 10, y: 20 }, { x: 90, y: 20 }, { cost: 6, blocked: null, steps: [{ hex: { num: 7 } }] });
  assert.equal(ok, false);
  assert.equal(stored.overlandState.spent, 0);
  assert.deepEqual(globalThis.game.time.advanced, []);
  assert.equal(updates.length, 1);
  const [changes, options] = updates[0];
  assert.deepEqual(changes, { x: 10, y: 20 });
  assert.equal(options.movement.t.waypoints[0].action, "displace");
  assert.equal(options["shadowdark-enhancer"].overlandRollback, true);
});

test("moves queued behind a refused one go back to the last paid position, not to where they started (#245 review)", async () => {
  travellingDay();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);        // 5 points
  const updates = [];
  const doc = { id: "t", parent: null, update: async (changes) => { updates.push(changes); } };
  const P = (x) => ({ x, y: 0, elevation: 0 });
  const step = (num) => ({ cost: 1, blocked: null, steps: [{ hex: { num } }] });
  await recordMove(doc, P(0), P(100), { cost: 4, blocked: null, steps: [{ hex: { num: 1 } }] });   // 1 point left
  // A→B→C→D, cost 1 each, all applied by the server before the queue reaches them.
  const results = await Promise.all([
    recordMove(doc, P(100), P(200), step(2)),   // A→B: paid, the last point
    recordMove(doc, P(200), P(300), step(3)),   // B→C: over budget
    recordMove(doc, P(300), P(400), step(4)),   // C→D: starts where a refused move ended
  ]);
  assert.deepEqual(results, [true, false, false]);
  assert.deepEqual(updates, [{ x: 200, y: 0 }, { x: 200, y: 0 }], "both rollbacks land on B");
  assert.equal(stored.overlandState.hex.num, 2, "the recorded hex is B");
  assert.equal(stored.overlandState.spent, 5, "one point charged for the chain");

  // Even an affordable move is refused when it starts from an unpaid spot.
  await applyAction({ action: "startDay", method: "walking" }, gm);        // a new day clears the chain
  updates.length = 0;
  await recordMove(doc, P(200), P(300), { cost: 9, blocked: null, steps: [{ hex: { num: 3 } }] });   // refused: 9 > 5
  assert.equal(await recordMove(doc, P(300), P(400), step(4)), false, "affordable, but it starts at the refused spot");
  assert.deepEqual(updates, [{ x: 200, y: 0 }, { x: 200, y: 0 }]);
  assert.equal(stored.overlandState.spent, 0);
  // Paid for later, the spot is clean again.
  assert.equal(await recordMove(doc, P(200), P(300), step(3)), true);
  assert.equal(await recordMove(doc, P(300), P(400), step(4)), true);
});

// ── Encounter checks (#232) ───────────────────────────────────────────────────

/** A travelling day with its check hours from these d12s, and encounter.check recording its calls. */
async function dayWithChecks(d12s, hits = []) {
  travellingDay();
  const calls = [];
  globalThis.game.shadowdarkEnhancer.encounter = {
    check: async (opts) => { calls.push({ ...opts, at: globalThis.game.time.worldTime }); return { hit: hits.shift() ?? false }; },
  };
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  dice.push(3, ...d12s);                 // the weather, then the four check hours
  await applyAction({ action: "startDay", method: "walking" }, gm);
  globalThis.game.time.advanced.length = 0;
  globalThis.game.time.options.length = 0;
  return calls;
}

test("Start day rolls four check hours and keeps them off chat; a check already past falls due at once, quietly", async () => {
  const calls = await dayWithChecks([2, 9, 1, 12]);  // day 07:00 and 14:00, night 18:00 and 05:00
  assert.ok(rolled.includes("4d12"), "the book's two and two");
  const hours = stored.overlandState.checks.map((c) => [c.half, c.at, c.chance]);
  assert.deepEqual(hours, [
    ["day", at(1301, 6, 21, 7), 1], ["day", at(1301, 6, 21, 14), null],
    ["night", at(1301, 6, 21, 18), null], ["night", at(1301, 6, 22, 5), null],
  ], "only the rolled check has its chance yet");
  // The Travel panel's Encounters step lists the hours for the GM; chat gets nothing (#257).
  assert.ok(!cards.some((c) => /check\.hours/.test(String(c.content ?? ""))), "no check-hours line");
  assert.equal(calls.length, 1, "07:00 had gone by when the day started at 08:00");
  assert.equal(calls[0].quiet, true, "Overland's checks are quiet");
  assert.equal(calls[0].threshold, 1);
  assert.equal(calls[0].travel, false, "Start day's check isn't hex travel (#273)");
  assert.deepEqual(stored.overlandState.checks.map((c) => c.rolled), [true, false, false, false]);
});

test("each check rolls at the chance of its moment: the setting, a change counting at once (#257)", async () => {
  const calls = await dayWithChecks([2, 9, 1, 12]);          // 07:00 went at the 08:00 start; 14:00, 18:00, 05:00 ahead
  assert.equal(calls[0].threshold, 1, "the book's 1 in 6");
  stored.overlandEncounterChance = 3;                        // the GM's Adjust, mid-day
  await advanceTravel(at(1301, 6, 21, 15), "clock");
  assert.equal(calls[1].threshold, 3, "the 14:00 check rolls at the new chance");
  assert.deepEqual(stored.overlandState.checks.map((c) => c.chance), [1, 3, null, null], "each marked with the chance it rolled at");
});

test("on a pushed day each check rolls at one more, the night's too, never past 6 in 6 (#257)", async () => {
  for (const [setting, chance] of [[undefined, 2], [5, 6]]) {
    travellingDay();
    if (setting) stored.overlandEncounterChance = setting;
    const thresholds = [];
    globalThis.game.shadowdarkEnhancer.encounter = { check: async (opts) => { thresholds.push(opts.threshold); return { hit: false }; } };
    globalThis.game.time.worldTime = at(1301, 6, 21, 5);
    dice.push(3, 2, 9, 1, 12);
    await applyAction({ action: "startDay", method: "walking", pushed: true }, gm);
    await advanceTravel(at(1301, 6, 22, 6), "camp");
    assert.deepEqual(thresholds, [chance, chance, chance, chance], `setting ${setting ?? "unset"}`);
    assert.deepEqual(stored.overlandState.checks.map((c) => c.chance), [chance, chance, chance, chance]);
  }
});

test("Start day rolls as many check hours as the settings say; a new number waits for the next Start day (#257)", async () => {
  travellingDay();
  stored.overlandEncounterDay = 1;
  stored.overlandEncounterNight = 3;
  globalThis.game.time.worldTime = at(1301, 6, 21, 5);
  dice.push(3, 4, 1, 2, 3);                                  // the weather; 09:00 by day; the night's 18:00, 19:00 and 20:00 spread to 2 h apart
  await applyAction({ action: "startDay", method: "walking" }, gm);
  assert.deepEqual(stored.overlandState.checks.map((c) => [c.half, c.at]), [
    ["day", at(1301, 6, 21, 9)], ["night", at(1301, 6, 21, 18)], ["night", at(1301, 6, 21, 20)], ["night", at(1301, 6, 21, 22)],
  ]);
  stored.overlandEncounterDay = stored.overlandEncounterNight = 0;
  assert.equal(stored.overlandState.checks.length, 4, "today's checks stay");
  rolled.length = 0;
  await applyAction({ action: "startDay", method: "walking" }, gm);
  assert.deepEqual(stored.overlandState.checks, [], "the next Start day: none set, none rolled");
  assert.ok(!rolled.some((f) => f.endsWith("d12")), "and no dice for them");
});

test("Start day with nothing given reads the party and keeps the standing pace; a push chosen there becomes it (#257)", async () => {
  travellingDay();
  await applyAction({ action: "pace", pace: "push" }, gm);
  assert.equal(stored.overlandState.pace, "push", "no day open: the pace waits for Start day");
  globalThis.game.time.worldTime = at(1301, 6, 21, 5);
  dice.push(3, 2, 9, 1, 12);
  assert.equal((await applyAction({ action: "startDay" }, gm)).ok, true);
  const s = stored.overlandState;
  assert.deepEqual([s.method, s.pushed, s.base, s.budget], ["walking", true, 5, 7], "on foot, pushed from the standing pace");
  const back = await applyAction({ action: "pace", pace: "normal" }, gm);
  assert.deepEqual([back.today, stored.overlandState.budget], [true, 5], "nothing moved yet: today's pace changes too");
  stored.overlandState.members = ["mine"];
  assert.equal((await applyAction({ action: "pace", pace: "push" }, { id: "player2", isGM: false })).ok, false, "not their character");
  assert.deepEqual(await applyAction({ action: "pace", pace: "push" }, { id: "player1", isGM: false }), { ok: true, today: true, changed: true }, "a player whose character travels sets it before the party moves");
  dice.push(3, 2, 9, 1, 12);
  await applyAction({ action: "startDay", pushed: true }, gm);
  assert.equal(stored.overlandState.pace, "push", "Start day's push is the standing pace from now on");
});

test("a move across a check hour rolls it at its hour; a hit stops the clock there, and Continue finishes the move", async () => {
  const calls = await dayWithChecks([2, 9, 1, 12], [false, true]);   // 07:00 misses at the start, 14:00 hits
  // 5 points at 8 h over 5: 8 hours, 08:00 to 16:00, through the 14:00 check.
  const ok = await recordMove({ parent: null }, { x: 0, y: 0 }, { x: 100, y: 0 }, { cost: 5, blocked: null, steps: [{ hex: { num: 9 } }] });
  assert.equal(ok, true);
  const target = at(1301, 6, 21, 8) + 5 * 8 * 3600 / 5;          // 16:00
  assert.equal(globalThis.game.time.worldTime, at(1301, 6, 21, 14), "the clock stopped at the hit");
  assert.deepEqual(stored.overlandState.pending, { until: target, reason: "move" });
  assert.equal(calls.at(-1).at, at(1301, 6, 21, 14), "rolled at its hour");
  assert.equal(calls.at(-1).travel, true, "a move's check is hex travel (#273)");
  assert.equal(stored.overlandState.spent, 5, "the move itself is paid");

  // Moving on before Continue is refused, and the clock stays put.
  const refused = await recordMove({ id: "t", parent: null, update: async () => {} }, { x: 100, y: 0 }, { x: 200, y: 0 },
    { cost: 1, blocked: null, steps: [{ hex: { num: 10 } }] });
  assert.equal(refused, false);
  assert.equal(globalThis.game.time.worldTime, at(1301, 6, 21, 14));
  assert.deepEqual(await applyAction({ action: "resume" }, { id: "player1", isGM: false }),
    { ok: false, error: "SDE.overland.notify.encounterGm" }, "a player can't continue, and is told it is the GM's, not that they do not own a party");

  const res = await applyAction({ action: "resume" }, gm);
  assert.equal(res.ok, true);
  assert.equal(globalThis.game.time.worldTime, target, "Continue finishes the move");
  assert.equal(stored.overlandState.pending, null);
  assert.equal(calls.length, 2, "18:00 is still ahead");
  assert.equal((await applyAction({ action: "resume" }, gm)).ok, false, "nothing left to continue");
});

test("a walk keeps one deadline across the checks that miss: each is reached at its share of the walk, the walk takes all its time (#324 review)", async () => {
  const calls = await dayWithChecks([2, 9, 1, 12]);   // day 07:00 (past) and 14:00, night 18:00 and 05:00
  const t = globalThis.game.time;
  const start = t.worldTime, span = at(1301, 6, 21, 16) - start;
  const checkedAt = [];
  globalThis.game.shadowdarkEnhancer.encounter.check = async () => { checkedAt.push([t.worldTime, performance.now()]); return { hit: false }; };
  calls.length = 0;
  const began = performance.now();
  const { stopped } = await advanceTravel(start + span, "move", 900);
  const took = performance.now() - began;
  assert.equal(stopped, false);
  assert.equal(t.worldTime, start + span);
  assert.equal(t.advanced.reduce((sum, dt) => sum + dt, 0), span, "the whole clock, once");
  // 14:00 is 6 of the 8 hours: 675 ms into the walk, not when its slices happen to run out.
  assert.equal(checkedAt.length, 1);
  const checkedAfter = checkedAt[0][1] - began;
  assert.ok(checkedAfter >= 650 && checkedAfter < 800, `the 14:00 check came ${Math.round(checkedAfter)} ms in, at 6/8 of the walk`);
  assert.ok(took >= 880 && took < 1100, `the walk took all 900 ms, ${Math.round(took)} ms`);
});

test("a hit still stops a walk at once, without waiting out what is left of it (#324 review)", async () => {
  await dayWithChecks([2, 9, 1, 12], [false, true]);   // 07:00 misses at the start, 14:00 hits
  const t = globalThis.game.time;
  const began = performance.now();
  const { stopped } = await advanceTravel(at(1301, 6, 21, 16), "move", 900);
  const took = performance.now() - began;
  assert.equal(stopped, true);
  assert.equal(t.worldTime, at(1301, 6, 21, 14));
  assert.ok(took < 850, `it stopped at the hit, ${Math.round(took)} ms`);
});

test("Continue runs the rest of a move as a time-lapse when the party's scene is on this screen, and in one step when it is not", async () => {
  const times = globalThis.game.time, savedLookup = globalThis.fromUuidSync;
  // A move whose 14:00 check hit: two hours of it are left for Continue.
  const held = async () => {
    await dayWithChecks([2, 9, 1, 12], [false, true]);
    await recordMove({ parent: null }, { x: 0, y: 0 }, { x: 100, y: 0 }, { cost: 5, blocked: null, steps: [{ hex: { num: 9 } }] });
    assert.deepEqual(stored.overlandState.pending, { until: at(1301, 6, 21, 16), reason: "move" });
    stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.travel-scene.Token.t" };
    registerOverland();
    times.advanced.length = 0;
    times.options.length = 0;
  };
  globalThis.fromUuidSync = (uuid) => (uuid === "Scene.travel-scene.Token.t" ? { parent: { id: "travel-scene" } } : null);
  try {
    await held();
    globalThis.canvas = { scene: { id: "somewhere-else" } };
    assert.equal((await applyAction({ action: "resume" }, gm)).ok, true);
    assert.deepEqual(times.advanced, [2 * 3600], "the party's scene isn't the one on screen: one step");
    assert.equal(times.options[0], undefined);

    await held();
    globalThis.canvas = { scene: { id: "travel-scene" } };
    const started = performance.now();
    assert.equal((await applyAction({ action: "resume" }, gm)).ok, true);
    const took = performance.now() - started;
    assert.equal(times.worldTime, at(1301, 6, 21, 16));
    assert.equal(times.advanced.length, 15, "2 hours is 2.2 s, a slice every 150");
    assert.equal(times.advanced.reduce((sum, dt) => sum + dt, 0), 2 * 3600);
    assert.ok(times.options.every((o) => o?.["shadowdark-enhancer"]?.paceMs === 150), "the sky is told the pace");
    assert.ok(took >= 2000 && took < 3400, `it took the time-lapse, ${Math.round(took)} ms`);
  } finally {
    delete globalThis.canvas;
    globalThis.fromUuidSync = savedLookup;
  }
});

test("an advance through the night rolls the night checks in time order, and stops for none that miss", async () => {
  const calls = await dayWithChecks([2, 9, 1, 12]);
  const dawn = at(1301, 6, 22, 6);
  const { stopped } = await advanceTravel(dawn, "camp");
  assert.equal(stopped, false);
  assert.deepEqual(calls.slice(1).map((c) => c.at), [at(1301, 6, 21, 14), at(1301, 6, 21, 18), at(1301, 6, 22, 5)]);
  assert.ok(calls.slice(1).every((c) => c.travel === false), "camp's checks aren't hex travel (#273)");
  assert.equal(globalThis.game.time.worldTime, dawn);
  assert.ok(stored.overlandState.checks.every((c) => c.rolled));
});

test("a hit with checks still due at the same moment leaves them for Continue, not the next move (#246 review)", async () => {
  // A late Start day at 08:00: 06:00 and 07:00 are both overdue, and the first hits.
  const calls = await dayWithChecks([1, 2, 1, 12], [true]);
  assert.equal(calls.length, 1);
  assert.deepEqual(stored.overlandState.pending, { until: at(1301, 6, 21, 8), reason: "day" }, "no clock left, but a check is");
  assert.equal(stored.overlandState.checks[1].rolled, false);
  const res = await applyAction({ action: "resume" }, gm);
  assert.deepEqual(res, { ok: true, stopped: false });
  assert.equal(calls.length, 2, "Continue rolls the 07:00 check");
  assert.equal(calls[1].label, "SDE.overland.check.day");
  assert.equal(calls[1].travel, false, "Continue keeps the day's reason (#273)");
  assert.equal(stored.overlandState.pending, null);
  assert.equal(globalThis.game.time.worldTime, at(1301, 6, 21, 8), "and moves no clock");
});

test("a travel check resolves its table on the travel token's scene, not the one being viewed (#246 review)", async () => {
  travellingDay();
  const travelScene = { id: "travel-scene" };
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.travel-scene.Token.t" };
  registerOverland();
  globalThis.fromUuidSync = (uuid) => (uuid === "Scene.travel-scene.Token.t" ? { parent: travelScene } : null);
  const calls = [];
  globalThis.game.shadowdarkEnhancer.encounter = { check: async (opts) => { calls.push(opts); return { hit: false }; } };
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  dice.push(3, 1, 12, 1, 12);            // 06:00 is overdue
  await applyAction({ action: "startDay", method: "walking" }, gm);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].scene, travelScene);
});

// ── Roll a check now (#257, the Encounters step) ──────────────────────────────

test("Roll a check now: one quiet check at this hour on the travel hex, at the chance of the moment; a miss changes nothing", async () => {
  const calls = await dayWithChecks([12, 12, 12, 12]);      // 17:00 and 05:00: nothing due at 08:00
  stored.overlandEncounterChance = 2;
  const before = structuredClone(stored.overlandState);
  const now = globalThis.game.time.worldTime;
  assert.deepEqual(await applyAction({ action: "checkNow" }, gm), { ok: true, hit: false, chance: 2 });
  assert.equal(calls.length, 1);
  const [c] = calls;
  assert.deepEqual([c.threshold, c.quiet, c.travel, c.at, c.label], [2, true, false, now, "SDE.overland.check.day"]);
  assert.deepEqual(stored.overlandState, before, "the day's checks, the encounter and the clock are as they were");
  assert.equal(globalThis.game.time.worldTime, now);
});

test("Roll a check now: a hit holds its encounter with no pending; another waits for Continue", async () => {
  travellingDay();
  globalThis.game.time.worldTime = at(1301, 6, 21, 5);
  dice.push(3, 12, 12, 12, 12);
  await applyAction({ action: "startDay", method: "walking", pushed: true }, gm);
  const calls = [];
  globalThis.game.shadowdarkEnhancer.encounter = {
    check: async (opts) => { calls.push(opts); return { hit: true, encounter: { kind: "flavor", text: "Smoke on the ridge" } }; },
  };
  globalThis.game.time.worldTime = at(1301, 6, 21, 21);     // a night hour, the day's own checks left alone
  assert.deepEqual(await applyAction({ action: "checkNow" }, gm), { ok: true, hit: true, chance: 2 }, "pushed: one more");
  const enc = stored.overlandState.encounter;
  assert.deepEqual([enc.at, enc.half, enc.chance, enc.kind, enc.text], [at(1301, 6, 21, 21), "night", 2, "flavor", "Smoke on the ridge"]);
  assert.equal(calls[0].label, "SDE.overland.check.night");
  assert.equal(stored.overlandState.pending, null, "no advance was stopped");
  assert.ok(stored.overlandState.checks.every((ch) => !ch.rolled), "the day's checks are untouched");
  assert.deepEqual(await applyAction({ action: "checkNow" }, gm), { ok: false, error: "SDE.overland.notify.checkHeld" });
  assert.equal(calls.length, 1, "a second hit would replace the first: not rolled");
  assert.deepEqual(await applyAction({ action: "resume" }, gm), { ok: true });
  assert.equal(stored.overlandState.encounter, null, "Continue clears it");
});

test("Roll a check now is a GM's, while travelling; a GM who isn't the active GM sends it there", async () => {
  const calls = await dayWithChecks([12, 12, 12, 12]);
  assert.deepEqual(await applyAction({ action: "checkNow" }, { id: "player1", isGM: false }), { ok: false, error: "SDE.overland.notify.checkGmOnly" });
  CrawlState._state = { ...CrawlState._state, mode: "off" };
  assert.equal((await applyAction({ action: "checkNow" }, gm)).error, "SDE.overland.notify.notTravelling");
  assert.equal(calls.length, 0);
  const { user, users } = globalThis.game;
  const queried = [];
  try {
    globalThis.game.user = { id: "player1", isGM: false };
    assert.equal((await checkNow()).ok, false, "a player's click goes nowhere");
    globalThis.game.user = { id: "gm2", isGM: true, hasPermission: () => true };
    globalThis.game.users = { ...users, activeGM: { id: "gm", query: async (name, data) => { queried.push([name, data]); return { ok: true, hit: false, chance: 1 }; } } };
    assert.deepEqual(await checkNow(), { ok: true, hit: false, chance: 1 });
  } finally {
    globalThis.game.user = user;
    globalThis.game.users = users;
  }
  assert.deepEqual(queried, [["shadowdark-enhancer.overland", { action: "checkNow" }]]);
});

// ── Forage, camp and the underground check (#233) ─────────────────────────────

/** Let the forage roll, which runs after the queue, finish. */
const settle = () => new Promise((resolve) => { setTimeout(resolve, 20); });

function campWorld({ climate = null, weather = null, hex = { num: 1, terrain: "forest", region: "R", features: [] } } = {}) {
  travellingDay();
  for (const a of Object.values(actors)) { a.items.length = 0; a.created.length = 0; a.flags = {}; }
  statResults.length = statRolls.length = 0;
  const damage = [];
  Object.assign(globalThis.game.shadowdarkEnhancer, {
    statDamage: { apply: async (actor, ability, amount) => { damage.push([actor.id, ability, amount]); } },
    time: { season: () => ({ key: "summer" }), isNight: () => false, format: () => "" },
    encounter: { check: async () => ({ hit: false }) },
  });
  if (climate) globalThis.game.shadowdarkEnhancer.rules.climate = () => climate;
  stored.overlandState = { ...stored.overlandState, members: ["mine", "theirs"], hex, weather };
  registerOverland();
  return damage;
}

test("forage: once a day, the owner rolls INT at DC 12, and a success adds a ration", async () => {
  campWorld();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  statResults.push({ success: true });
  const res = await applyAction({ action: "forage", actorId: "mine" }, { id: "player1", isGM: false });
  assert.equal(res.ok, true);
  await settle();
  assert.deepEqual(statRolls, [{ id: "mine", ability: "int", dc: 12 }]);
  assert.equal(actors.mine.created.length, 1, "a new Rations stack");
  assert.equal(actors.mine.created[0].system.quantity, 1);
  assert.equal((await applyAction({ action: "forage", actorId: "mine" }, gm)).ok, false, "once a day");

  // A second forager with a stack: the stack grows. A failure finds nothing.
  const stack = rations(actors.theirs, 2);
  statResults.push({ success: false });
  await applyAction({ action: "forage", actorId: "theirs" }, gm);
  await settle();
  assert.equal(stack.system.quantity, 2, "a failed forage finds nothing");
});

test("a normal pace forages everyone on the day's first move, no one asked; a pushed day forages no one", async () => {
  campWorld();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  statResults.push({ success: true }, { success: false });
  const step = { cost: 1, blocked: null, steps: [{ hex: { num: 7 } }] };
  await recordMove({ parent: null }, { x: 0, y: 0 }, { x: 100, y: 0 }, step);
  await settle();
  assert.deepEqual(statRolls.map((r) => [r.id, r.dc]), [["mine", 12], ["theirs", 12]]);
  assert.deepEqual(stored.overlandState.foraged, ["mine", "theirs"]);
  await recordMove({ parent: null }, { x: 100, y: 0 }, { x: 200, y: 0 }, step);
  await settle();
  assert.equal(statRolls.length, 2, "only the first move");

  campWorld();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking", pushed: true }, gm);
  await recordMove({ parent: null }, { x: 0, y: 0 }, { x: 100, y: 0 }, step);
  await settle();
  assert.deepEqual([statRolls.length, stored.overlandState.foraged], [0, []]);
});

test("forage is refused with no day open and on a pushed day; DC 18 when harsh; impossible in a harsh storm", async () => {
  campWorld();
  assert.equal((await applyAction({ action: "forage", actorId: "mine" }, gm)).error, "SDE.overland.notify.forageNoDay");
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking", pushed: true }, gm);
  assert.equal((await applyAction({ action: "forage", actorId: "mine" }, gm)).error, "SDE.overland.notify.foragePushed");

  campWorld({ climate: { harsh: "always" } });
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  await applyAction({ action: "forage", actorId: "mine" }, gm);
  await settle();
  assert.equal(statRolls[0].dc, 18, "harsh: DC 18");

  campWorld({ climate: { harsh: "storm" } });
  dice.push(1);                                    // a stormy day, in a climate harsh in storms
  await applyAction({ action: "startDay", method: "walking" }, gm);
  assert.equal((await applyAction({ action: "forage", actorId: "mine" }, gm)).error, "SDE.overland.notify.forageImpossible");
});

test("camp without Extras: to dawn with the night's checks; 1 ration each, and 1 CON for whoever has none", async () => {
  const damage = campWorld();
  dice.push(3, 2, 9, 1, 12);                       // the weather, and checks at 07:00, 14:00, 18:00, 05:00
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const stack = rations(actors.mine, 1);
  dice.push(4);                                    // the new day's weather
  const res = await applyAction({ action: "camp" }, gm);
  assert.deepEqual(res, { ok: true, stopped: false });
  assert.equal(globalThis.game.time.worldTime, at(1301, 6, 22, 6), "the 05:00 night check rolled on the way; camp breaks at 06:00, not at the 04:30 sunrise");
  assert.equal(actors.mine.items.includes(stack), false, "Mine ate the one ration");
  assert.deepEqual(damage, [["theirs", "con", 1]], "Theirs had none");
  assert.equal(stored.overlandState.day, null, "the day closes and waits for Start day");
  assert.equal(stored.overlandState.weather.roll, 4, "the new day's weather is rolled at dawn");
});

test("camp in a harsh climate: 2 rations each, and one ration counts as none", async () => {
  const damage = campWorld({ climate: { harsh: "always" } });
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const one = rations(actors.mine, 1);
  const three = rations(actors.theirs, 3);
  dice.push(4);
  await applyAction({ action: "camp" }, gm);
  assert.equal(one.system.quantity, 1, "Mine keeps the single ration");
  assert.equal(three.system.quantity, 1, "Theirs ate two");
  assert.deepEqual(damage, [["mine", "con", 1]]);
});

test("the rations are eaten at camp; a hit during the night stops it, and Continue finishes to dawn", async () => {
  const damage = campWorld();
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const hits = [false, true];                     // 14:00 misses, 18:00 hits (07:00 went at the start)
  globalThis.game.shadowdarkEnhancer.encounter.check = async () => ({ hit: hits.shift() ?? false });
  const res = await applyAction({ action: "camp" }, gm);
  assert.deepEqual(res, { ok: true, stopped: true });
  assert.equal(globalThis.game.time.worldTime, at(1301, 6, 21, 18));
  assert.equal(stored.overlandState.pending.reason, "camp");
  assert.equal(damage.length, 2, "both went without, at camp");
  assert.equal(stored.overlandState.camp.interrupted, null, "nothing that turned up was a creature");
  dice.push(4);
  await applyAction({ action: "resume" }, gm);
  assert.equal(stored.overlandState.day, null);
  assert.equal(damage.length, 2, "nobody eats twice");
});

test("a creature in the camp's night interrupts the rest; the dawn's chat says when (#257)", async () => {
  campWorld();
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const draws = [{ hit: false }, { hit: true, encounter: { kind: "flavor", text: "A rockslide" } }, { hit: true, encounter: { kind: "monster", name: "Wolf" } }];
  globalThis.game.shadowdarkEnhancer.encounter.check = async () => draws.shift() ?? { hit: false };
  await applyAction({ action: "camp" }, gm);
  assert.equal(stored.overlandState.encounter.interrupts, false, "a rockslide wakes nobody");
  await applyAction({ action: "resume" }, gm);
  const { encounter, camp } = stored.overlandState;
  assert.deepEqual([encounter.name, encounter.interrupts, camp.interrupted], ["Wolf", true, encounter.at]);
  const posted = [];
  globalThis.ChatMessage.create = async (m) => { posted.push(m.content); };
  dice.push(4);
  await applyAction({ action: "resume" }, gm);
  assert.equal(stored.overlandState.day, null);
  assert.ok(posted.some((c) => c.includes("SDE.overland.camp.interruptedCon")), "without Extras, the CON check is the GM's");
});

test("a creature on a day check still to roll when camp was made early doesn't interrupt the rest (#282 review)", async () => {
  campWorld();
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  // The day's 07:00 check is still to roll when camp is made at 08:00: it rolls first, and a wolf turns up.
  const draws = [{ hit: true, encounter: { kind: "monster", name: "Wolf" } }];
  globalThis.game.shadowdarkEnhancer.encounter.check = async () => draws.shift() ?? { hit: false };
  await applyAction({ action: "camp" }, gm);
  const { encounter, camp } = stored.overlandState;
  assert.deepEqual([encounter.name, encounter.half, encounter.interrupts, camp.interrupted], ["Wolf", "day", false, null]);
});

test("camp opens Shadowdark Extras' camp before the night and finishes its rest at dawn, when the travel token is its party (#257)", async () => {
  const damage = campWorld();
  const opened = [];
  const dawns = [];
  globalThis.game.modules = { get: (id) => (id === "shadowdark-extras" ? {
    active: true,
    api: { party: { list: () => [party] }, camping: {
      open: async (opts) => { opened.push({ ...opts, at: globalThis.game.time.worldTime }); return { completed: true, pending: true, fed: {} }; },
      dawn: async (opts) => { dawns.push({ ...opts, at: globalThis.game.time.worldTime }); return { completed: true, rested: {} }; },
    } },
  } : null) };
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.party" };
  registerOverland();
  globalThis.fromUuidSync = partyUuids;
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  dice.push(4);
  await applyAction({ action: "camp" }, gm);
  globalThis.game.modules = { get: () => null };
  assert.equal(opened.length, 1);
  assert.equal(opened[0].party, party);
  assert.deepEqual(opened[0].members.map((a) => a.id), ["mine", "theirs"]);
  assert.equal(opened[0].rationsEach, 1);
  assert.deepEqual([opened[0].advanceTime, opened[0].deferRest], [false, true]);
  assert.deepEqual(dawns.map((d) => [d.party, d.interrupted]), [[party, false]]);
  assert.ok(dawns[0].at > opened[0].at, "the tasks before the night, the rest after it");
  assert.deepEqual(damage, [], "Overland eats nothing on top");
});

test("the underground check: a season change on deep tunnels asks each member for CHA 12; a failure costs 1d4 CHA", async () => {
  const damage = campWorld({ hex: { num: 5, terrain: "deep_tunnels", region: "R", features: [] } });
  statResults.push({ success: true }, { success: false }, { success: false }, { success: true });
  dice.push(3, 2);                                 // the 1d4 for each failure
  await undergroundCheck({ crossed: { seasonChanges: 2 } });
  assert.deepEqual(statRolls.map((r) => [r.id, r.ability, r.dc]),
    [["mine", "cha", 12], ["theirs", "cha", 12], ["mine", "cha", 12], ["theirs", "cha", 12]], "once per season crossed");
  assert.deepEqual(damage, [["theirs", "cha", 3], ["mine", "cha", 2]]);

  statRolls.length = 0;
  await undergroundCheck({ crossed: { seasonChanges: 0 } });
  campWorld();
  await undergroundCheck({ crossed: { seasonChanges: 1 } });
  assert.equal(statRolls.length, 0, "no season change, or not on deep tunnels: nothing");
});

test("camp breaks at 06:00 when both night checks come before it, not at the 04:30 sunrise", async () => {
  campWorld();
  dice.push(3, 2, 9, 1, 1);                       // night checks at 18:00 and 18:00
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  dice.push(4);
  await applyAction({ action: "camp" }, gm);
  const t = globalThis.game.time.worldTime;
  assert.equal(t, at(1301, 6, 22, 6));
});

test("a camp made after the summer sunrise but before 06:00 breaks at 06:00 that morning, not the next 04:30 (#428/#440 review)", async () => {
  campWorld();
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  globalThis.game.time.worldTime = at(1301, 6, 22, 5);
  dice.push(4);
  await applyAction({ action: "camp" }, gm);
  assert.equal(globalThis.game.time.worldTime, at(1301, 6, 22, 6));
});

test("a camp made between 06:00 and a winter sunrise breaks at that sunrise the same morning, in daylight (#440 review)", async () => {
  campWorld();
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 12, 20, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  globalThis.game.time.worldTime = at(1301, 12, 21, 6.5);
  dice.push(4);
  await applyAction({ action: "camp" }, gm);
  const t = globalThis.game.time.worldTime;
  assert.ok(t > at(1301, 12, 21, 7) && t < at(1301, 12, 21, 8), `ended at the sunrise, not the next 06:00 (${t - at(1301, 12, 21)})`);
});

test("camp's last night check hitting stops the night there and leaves the camp for Continue (#247 review)", async () => {
  const damage = campWorld();
  dice.push(3, 2, 9, 1, 12);                       // night checks at 18:00 and 05:00, before the 06:00 camp end
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const hits = [false, false, true];               // 14:00, 18:00 miss; 05:00, the last, hits
  globalThis.game.shadowdarkEnhancer.encounter.check = async () => ({ hit: hits.shift() ?? false });
  const res = await applyAction({ action: "camp" }, gm);
  assert.deepEqual(res, { ok: true, stopped: true });
  assert.equal(globalThis.game.time.worldTime, at(1301, 6, 22, 5));
  assert.deepEqual(stored.overlandState.pending, { until: at(1301, 6, 22, 6), reason: "camp" }, "Continue goes on to 06:00");
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "resume" }, gm), { ok: true, stopped: false });
  assert.equal(stored.overlandState.day, null, "the camp is finished");
  assert.equal(damage.length, 2);
});

test("an Extras camp window closed makes no camp; a dawn that's canceled or fails leaves the camp pending, and Continue tries it again (#247 review)", async () => {
  const damage = campWorld();
  const opens = [{ completed: false, fed: {} }, { completed: true, pending: true, fed: {} }];
  const replies = [{ completed: false }, Promise.reject(new Error("boom")), { completed: true, rested: {} }];
  let opened = 0;
  globalThis.game.modules = { get: (id) => (id === "shadowdark-extras" ? {
    active: true,
    api: { party: { list: () => [party] }, camping: { open: async () => opens.shift(), dawn: async () => { opened++; return replies.shift(); } } },
  } : null) };
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.party" };
  registerOverland();
  globalThis.fromUuidSync = partyUuids;
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const before = globalThis.game.time.worldTime;
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: false, error: "SDE.overland.notify.campNotMade" });
  assert.deepEqual([globalThis.game.time.worldTime, stored.overlandState.camp], [before, null], "no camp, no night");
  const res = await applyAction({ action: "camp" }, gm);
  assert.deepEqual(res, { ok: true, stopped: true }, "the dawn was canceled: not finished");
  const dawn = globalThis.game.time.worldTime;
  assert.deepEqual(stored.overlandState.pending, { until: dawn, reason: "camp" });
  assert.notEqual(stored.overlandState.day, null, "the day isn't closed");
  assert.deepEqual(await applyAction({ action: "resume" }, gm), { ok: true, stopped: true }, "it failed: still pending");
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "resume" }, gm), { ok: true, stopped: false });
  globalThis.game.modules = { get: () => null };
  assert.equal(opened, 3, "reopened each time, no second night");
  assert.equal(globalThis.game.time.worldTime, dawn);
  assert.equal(stored.overlandState.day, null);
  assert.deepEqual(damage, []);
});

test("camp waits for a forage roll still with its player before anyone eats (#247 review)", async () => {
  const damage = campWorld();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  let answer;
  statResults.push(new Promise((resolve) => { answer = resolve; }));   // the player hasn't rolled yet
  await applyAction({ action: "forage", actorId: "mine" }, gm);
  rations(actors.theirs, 1);
  dice.push(4);
  const camp = applyAction({ action: "camp" }, gm);
  await settle();
  assert.equal(stored.overlandState.day !== null, true, "camp is waiting on the forage");
  // Mine finds a ration; the camp then eats it.
  const create = actors.mine.createEmbeddedDocuments;
  actors.mine.createEmbeddedDocuments = async function (type, data) { this.created.push(...data); rations(this, 1); };
  answer({ success: true });
  await camp;
  actors.mine.createEmbeddedDocuments = create;
  assert.deepEqual(damage, [], "nobody went hungry");
  assert.equal(stored.overlandState.day, null);
});

test("Start day takes the day's hexes typed in its dialog, so travel works before any rules data is imported", async () => {
  travellingDay();
  globalThis.game.shadowdarkEnhancer = { rules: { hexesPerDay: () => null } };   // an empty rules table
  dice.push(3);
  const refused = await applyAction({ action: "startDay", method: "walking" }, gm);
  assert.equal(refused.ok, false, "nothing typed and nothing in the rules: refused");
  assert.equal(refused.error, "SDE.overland.notify.noBase");
  dice.push(3);
  const res = await applyAction({ action: "startDay", method: "walking", hexes: 4 }, gm);
  assert.equal(res.ok, true);
  assert.equal(stored.overlandState.budget, 4);
  assert.equal(stored.overlandState.pointSeconds, 2 * 3600, "8 hours over the 4 typed");

  // Typed hexes win over the rules data too.
  globalThis.game.shadowdarkEnhancer = { rules: { hexesPerDay: () => 5 } };
  await applyAction({ action: "startDay", method: "walking", hexes: 3, pushed: true }, gm);
  assert.equal(stored.overlandState.budget, 4, "3 typed, pushed: floor(4.5)");
});

test("the Start day dialog says what to press when hexes per day isn't set, and its button opens the Rules Data step (#299)", async () => {
  const EN = JSON.parse((await import("node:fs")).readFileSync("languages/en.json", "utf8"));
  const dialog = async (rules) => {
    globalThis.game.shadowdarkEnhancer = { rules };
    const real = globalThis.foundry;
    let config;
    globalThis.foundry = { applications: { api: { DialogV2: { prompt: async (c) => { config = c; return null; } } } } };
    try { await askDay(); } finally { globalThis.foundry = real; }
    return config;
  };
  const empty = await dialog({ hexesPerDay: () => null });
  assert.match(EN["SDE.overland.day.hexesUnknown"], /Importer Hub > Rules Data > Import from GM Guide\. Or type today's hexes here\./);
  assert.match(empty.content, /SDE\.overland\.day\.hexesUnknown/);
  assert.match(empty.content, /<button type="button" data-sde-rules-open>/);
  const wired = [];
  empty.render(null, { element: { querySelector: (sel) => (sel === "[data-sde-rules-open]" ? { addEventListener: (type) => wired.push(type) } : null) } });
  assert.deepEqual(wired, ["click"]);

  const known = await dialog({ hexesPerDay: (m) => (m === "walking" ? 5 : null) });
  assert.doesNotMatch(known.content, /data-sde-rules-open/, "with the table filled there is nothing to press");
});

test("a dawn Extras has no rest for breaks the camp with a warning instead of retrying forever (#282 review)", async () => {
  campWorld();
  const warned = [];
  globalThis.ui.notifications.warn = (m) => warned.push(m);
  globalThis.game.modules = { get: (id) => (id === "shadowdark-extras" ? {
    active: true,
    api: { party: { list: () => [party] }, camping: {
      open: async () => ({ completed: true, pending: true, fed: {} }),
      dawn: async () => ({ completed: false, nothingPending: true }),
    } },
  } : null) };
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.party" };
  registerOverland();
  globalThis.fromUuidSync = partyUuids;
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false });
  globalThis.game.modules = { get: () => null };
  assert.equal(stored.overlandState.day, null, "the day closed");
  assert.deepEqual([stored.overlandState.pending, warned], [null, ["SDE.overland.notify.campRestGone"]]);
});

test("a camp whose Extras rest can't be finished at dawn waits for Extras, then finishes on the party that camped (#282 review)", async () => {
  campWorld();
  const dawns = [];
  const camping = {
    open: async () => ({ completed: true, pending: true, fed: {} }),
    dawn: async (opts) => { dawns.push(opts); return { completed: true, rested: {} }; },
  };
  // A reload with this Extras (or none): the state is read back from the setting.
  const reload = (extras) => { globalThis.game.modules = { get: (id) => (id === "shadowdark-extras" ? extras : null) }; registerOverland(); };
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.party" };
  reload({ active: true, api: { party: { list: () => [party] }, camping } });
  globalThis.fromUuidSync = partyUuids;
  dice.push(3, 2, 9, 1, 12);                       // the weather, and checks at 07:00, 14:00, 18:00, 05:00
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const hits = [false, true];                      // 14:00 misses, 18:00 hits: the night waits for Continue
  globalThis.game.shadowdarkEnhancer.encounter.check = async () => ({ hit: hits.shift() ?? false });
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: true });
  dice.push(4);                                    // the new day's weather, whenever the dawn comes
  const warned = [];
  globalThis.ui.notifications.warn = (m) => warned.push(m);

  // Extras is turned off before Continue: its rest is still on the party, so the camp waits for it.
  reload({ active: false });
  const res = await applyAction({ action: "resume" }, gm);
  const dawn = at(1301, 6, 22, 6);
  const held = () => ({ dawns: dawns.length, dayOpen: stored.overlandState.day !== null, camp: stored.overlandState.camp, pending: stored.overlandState.pending });
  assert.deepEqual({ ...held(), warned }, {
    dawns: 0, dayOpen: true, camp: { party: party.uuid, interrupted: null, ate: true, until: dawn, lightsOut: true }, pending: { until: dawn, reason: "camp" },
    warned: ["SDE.overland.notify.campNeedsExtras"],
  });
  assert.deepEqual(res, { ok: true, stopped: true });

  // An Extras with no camping.dawn can't finish it either.
  reload({ active: true, api: { party: { list: () => [party] }, camping: { open: camping.open } } });
  assert.deepEqual(await applyAction({ action: "resume" }, gm), { ok: true, stopped: true });
  assert.deepEqual([held().dawns, held().dayOpen, warned.length], [0, true, 2]);

  // Extras is back, and the travel token no longer stands for the party: the rest is finished on the party that camped, once.
  globalThis.fromUuidSync = (uuid) => (uuid === party.uuid ? party : null);
  reload({ active: true, api: { party: { list: () => [party] }, camping } });
  assert.deepEqual(await applyAction({ action: "resume" }, gm), { ok: true, stopped: false });
  assert.deepEqual(held(), { dawns: 1, dayOpen: false, camp: null, pending: null });
  assert.deepEqual(dawns, [{ party, interrupted: false }]);
  assert.equal(globalThis.game.time.worldTime, dawn, "no second night");
  assert.deepEqual(await applyAction({ action: "resume" }, gm), { ok: false, error: "SDE.overland.notify.nothingPending" });
  assert.equal(dawns.length, 1);
  globalThis.game.modules = { get: () => null };
});

// ── Make camp pressed again after something failed (#282 review) ─────────────

/** The next clock advance fails, as a lost write would, and moves nothing. */
function failNextAdvance() {
  const time = globalThis.game.time;
  const { advance } = time;
  time.advance = async () => { time.advance = advance; throw new Error("the clock write was lost"); };
}

/** A reload: the state is read back from the setting, as the server keeps it. */
function reloadState() {
  stored.overlandState = JSON.parse(JSON.stringify(stored.overlandState));
  registerOverland();
}

/** Counts the off-duty moves that put the lights out: each reads the light tracking setting once. */
function countLightsOut() {
  const { get } = globalThis.game.settings;
  const count = { n: 0 };
  globalThis.game.shadowdark = { lightSourceTracker: {} };
  globalThis.game.settings.get = (ns, key) => { if (key === "trackLightSources") count.n++; return get(ns, key); };
  count.stop = () => { globalThis.game.settings.get = get; delete globalThis.game.shadowdark; };
  return count;
}

/** Extras with one rest kept on the party, as its deferred camp does: the dawn claims it, so a second dawn finds none. */
function extrasKeepingOneRest() {
  const opened = [], granted = [];
  let kept = null;
  const camping = {
    open: async (opts) => { opened.push(opts); kept = opts.party; return { completed: true, pending: true, fed: {} }; },
    dawn: async ({ party: p, interrupted }) => {
      if (!p || kept !== p) return { completed: false, nothingPending: true };
      kept = null;
      granted.push(interrupted);
      return { completed: true, rested: {} };
    },
  };
  globalThis.game.modules = { get: (id) => (id === "shadowdark-extras" ? { active: true, api: { party: { list: () => [party] }, camping } } : null) };
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.party" };
  registerOverland();
  globalThis.fromUuidSync = partyUuids;
  return { opened, granted };
}

test("Make camp pressed again after the night failed goes on from where the camp got: nobody eats twice, the lights and the night come once (#282 review)", async () => {
  const damage = campWorld();
  dice.push(3, 2, 9, 1, 12);                       // the weather, and checks at 07:00, 14:00, 18:00, 05:00
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const stacks = [rations(actors.mine, 3), rations(actors.theirs, 3)];
  const posted = [];
  globalThis.ChatMessage.create = async (m) => { posted.push(m.content); };
  const lights = countLightsOut();
  failNextAdvance();                               // the night's first advance, to the 14:00 check, is lost
  await assert.rejects(applyAction({ action: "camp" }, gm));
  assert.equal(globalThis.game.time.worldTime, at(1301, 6, 21, 8), "no clock passed");
  assert.deepEqual(await applyAction({ action: "camp" }, { id: "player1", isGM: false }),
    { ok: false, error: "SDE.overland.notify.notPartyOwner" }, "a player who does not own the party sheet can't press it on");
  dice.push(4);                                    // the new day's weather
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false });
  lights.stop();
  assert.deepEqual(stacks.map((s) => s.system.quantity), [2, 2], "a ration each, once");
  assert.deepEqual(damage, []);
  assert.equal(lights.n, 1, "the lights went out once");
  assert.equal(globalThis.game.time.worldTime, at(1301, 6, 22, 6), "one night, to 06:00");
  assert.equal(stored.overlandState.day, null, "the camp is done");
  assert.deepEqual(["SDE.overland.camp.made", "SDE.overland.camp.dawn"].map((k) => posted.filter((c) => c.includes(k)).length), [1, 1]);
});

test("a creature's interruption survives a Continue that failed, a reload and Make camp again; Extras' window opens once and its dawn hears of the creature (#282 review)", async () => {
  campWorld();
  const { opened, granted } = extrasKeepingOneRest();
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const draws = [{ hit: false }, { hit: true, encounter: { kind: "monster", name: "Wolf" } }];   // 14:00 misses; a wolf at 18:00
  globalThis.game.shadowdarkEnhancer.encounter.check = async () => draws.shift() ?? { hit: false };
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: true });
  assert.equal(stored.overlandState.camp.interrupted, at(1301, 6, 21, 18));
  failNextAdvance();                               // Continue's advance to the 05:00 check is lost
  await assert.rejects(applyAction({ action: "resume" }, gm));
  reloadState();
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false });
  globalThis.game.modules = { get: () => null };
  assert.equal(opened.length, 1, "the tasks and rations aren't done again");
  assert.deepEqual(granted, [true], "the rest is finished once, interrupted by the wolf");
  assert.equal(globalThis.game.time.worldTime, at(1301, 6, 22, 6), "the night went on to 06:00");
  assert.equal(stored.overlandState.day, null);
});

test("a camp whose day's close was lost after Extras' dawn finishes it from a reload without a second rest or a second night (#282 review)", async () => {
  campWorld();
  const { opened, granted } = extrasKeepingOneRest();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  // The write that closes the day is lost once, after the dawn finished the rest.
  const { set } = globalThis.game.settings;
  globalThis.game.settings.set = async (ns, key, value) => {
    if (key === "overlandState" && value.day === null) { globalThis.game.settings.set = set; throw new Error("the write was lost"); }
    return set(ns, key, value);
  };
  await assert.rejects(applyAction({ action: "camp" }, gm));
  assert.deepEqual(granted, [false]);
  const dawn = globalThis.game.time.worldTime;
  reloadState();
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false });
  globalThis.game.modules = { get: () => null };
  assert.deepEqual([granted, opened.length], [[false], 1], "one rest, one camp window");
  assert.deepEqual([globalThis.game.time.worldTime, stored.overlandState.day], [dawn, null], "no second night, and the day is closed");
});

test("once the camp's dawn has closed the day, Make camp again makes no second camp, even when the dawn's weather failed (#282 review)", async () => {
  campWorld();
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const stack = rations(actors.mine, 3);
  rations(actors.theirs, 3);
  const realRoll = globalThis.Roll;
  globalThis.Roll = class { async evaluate() { throw new Error("the dice were lost"); } };   // the dawn's weather roll
  await assert.rejects(applyAction({ action: "camp" }, gm));
  globalThis.Roll = realRoll;
  const dawn = globalThis.game.time.worldTime;
  assert.equal(stored.overlandState.day, null, "the dawn closed the day before its weather");
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: false, error: "SDE.overland.notify.campNoDay" });
  assert.deepEqual([stack.system.quantity, globalThis.game.time.worldTime], [2, dawn], "no second meal, no second night");
});

test("a harsh storm blocks every hex, and the party can still camp at once on the day the dawn opened", async () => {
  campWorld({ climate: { harsh: "storm" } });
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  rations(actors.mine, 3);
  rations(actors.theirs, 3);
  dice.push(1);                                    // the next day's weather: a storm in a harsh climate
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false });
  assert.equal(stored.overlandState.weather.kind, "stormy");
  const dawn = globalThis.game.time.worldTime;
  assert.equal(stored.overlandState.day, null, "the camp closed the day");
  await applyAction({ action: "startDay", method: "walking" }, gm);
  assert.equal(stored.overlandState.day, dawn, "the storm's day is open, and nothing can move on it");
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false }, "waiting the storm out is a camp");
  assert.ok(globalThis.game.time.worldTime > dawn);
});

test("two Make camp presses queue up; the second, after the dawn, makes no second camp (#282 review)", async () => {
  campWorld();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const stack = rations(actors.mine, 3);
  rations(actors.theirs, 3);
  dice.push(4);
  const presses = await Promise.all([applyAction({ action: "camp" }, gm), applyAction({ action: "camp" }, gm)]);
  assert.deepEqual(presses, [{ ok: true, stopped: false }, { ok: false, error: "SDE.overland.notify.campNoDay" }]);
  assert.equal(stack.system.quantity, 2);
});

test("a GM's clock move through the night of a camp that failed still lets a creature interrupt its rest (#282 review)", async () => {
  campWorld();
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  failNextAdvance();
  await assert.rejects(applyAction({ action: "camp" }, gm));
  const draws = [{ hit: false }, { hit: true, encounter: { kind: "monster", name: "Wolf" } }];   // 14:00 misses; a wolf at 18:00
  globalThis.game.shadowdarkEnhancer.encounter.check = async () => draws.shift() ?? { hit: false };
  assert.deepEqual(await applyAction({ action: "clock", to: at(1301, 6, 22, 6) }, gm), { ok: true, stopped: true });
  const { encounter, camp } = stored.overlandState;
  assert.deepEqual([encounter.interrupts, camp.interrupted], [true, at(1301, 6, 21, 18)]);
  await applyAction({ action: "resume" }, gm);    // the rest of the clock move, past the camp's end
  const posted = [];
  globalThis.ChatMessage.create = async (m) => { posted.push(m.content); };
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false });
  assert.ok(posted.some((c) => c.includes("SDE.overland.camp.interruptedCon")), "the dawn says the rest was interrupted");
  assert.equal(globalThis.game.time.worldTime, at(1301, 6, 22, 6), "the camp adds no clock of its own");
});

/** The first write that records a camp is lost, as a dropped setting write would be. */
function loseCampWrite() {
  const { set } = globalThis.game.settings;
  globalThis.game.settings.set = async (ns, key, value) => {
    if (key === "overlandState" && value.camp) { globalThis.game.settings.set = set; throw new Error("the write was lost"); }
    return set(ns, key, value);
  };
}

test("the camp's save lost and the tab reloaded: Make camp again eats once (#282 pre-review)", async () => {
  campWorld();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const stacks = [rations(actors.mine, 3), rations(actors.theirs, 3)];
  loseCampWrite();
  await assert.rejects(applyAction({ action: "camp" }, gm));
  reloadState();
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false });
  assert.deepEqual(stacks.map((s) => s.system.quantity), [2, 2], "a ration each, once");
});

test("a ration write that fails partway: Make camp again feeds nobody twice (#282 pre-review)", async () => {
  const damage = campWorld();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const stacks = [rations(actors.mine, 3), rations(actors.theirs, 3)];
  const { update } = stacks[1];
  stacks[1].update = async function () { this.update = update; throw new Error("the write was lost"); };
  await assert.rejects(applyAction({ action: "camp" }, gm));
  reloadState();
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false });
  assert.deepEqual(stacks.map((s) => s.system.quantity), [2, 3], "Mine ate once; the ration Theirs lost isn't eaten again");
  assert.deepEqual(damage, []);
});

test("with Extras the camp is saved before its window opens: a lost save, or a tab lost while it was open, opens no second window (#282 pre-review)", async () => {
  campWorld();
  const { opened, granted } = extrasKeepingOneRest();
  const camping = globalThis.game.modules.get("shadowdark-extras").api.camping;
  const { open } = camping;
  let atOpen = null;
  camping.open = async (opts) => { atOpen = JSON.parse(JSON.stringify(stored.overlandState)); return open(opts); };
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  loseCampWrite();
  await assert.rejects(applyAction({ action: "camp" }, gm));
  assert.equal(opened.length, 0, "the window waits for the camp's save");
  reloadState();
  failNextAdvance();                               // the night's first advance is lost
  await assert.rejects(applyAction({ action: "camp" }, gm));
  assert.equal(opened.length, 1);
  // The tab went while the window was open: a reload finds the travel state as it was saved then.
  stored.overlandState = atOpen;
  reloadState();
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false });
  globalThis.game.modules = { get: () => null };
  assert.deepEqual([opened.length, granted], [1, [false]], "one window, one rest");
  assert.deepEqual([globalThis.game.time.worldTime, stored.overlandState.day], [at(1301, 6, 22, 6), null], "one night, to 06:00, and the day closed");
});

test("the camp's save lost and no reload: Make camp again in the same tab eats once (#282 pre-review)", async () => {
  campWorld();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const stacks = [rations(actors.mine, 3), rations(actors.theirs, 3)];
  loseCampWrite();
  await assert.rejects(applyAction({ action: "camp" }, gm));
  assert.equal(overlandState().camp, null, "this tab holds what the server holds");
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false });
  assert.deepEqual(stacks.map((s) => s.system.quantity), [2, 2], "a ration each, once");
});

test("with Extras a camp save lost in the same tab opens its window once, on the retry (#282 pre-review)", async () => {
  campWorld();
  const { opened, granted } = extrasKeepingOneRest();
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  loseCampWrite();
  await assert.rejects(applyAction({ action: "camp" }, gm));
  assert.equal(opened.length, 0);
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: false });
  globalThis.game.modules = { get: () => null };
  assert.deepEqual([opened.length, granted], [1, [false]], "one window, one rest");
});

test("a camp save that landed and then rejected: this tab holds the saved camp, and nobody eats twice (#282 pre-review)", async () => {
  campWorld();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const stacks = [rations(actors.mine, 3), rations(actors.theirs, 3)];
  const { set } = globalThis.game.settings;
  globalThis.game.settings.set = async (ns, key, value) => {
    await set(ns, key, value);
    if (key === "overlandState" && value.camp) { globalThis.game.settings.set = set; throw new Error("rejected after the write landed"); }
  };
  await assert.rejects(applyAction({ action: "camp" }, gm));
  assert.deepEqual(overlandState().camp, stored.overlandState.camp, "this tab holds what the server holds");
  dice.push(4);
  await applyAction({ action: "camp" }, gm);
  assert.ok(stacks.every((s) => s.system.quantity >= 2), "no ration is eaten twice");
});

test("a dawn Extras has no rest for after a creature woke the camp claims no CON roll (#282 pre-review)", async () => {
  campWorld();
  globalThis.game.modules = { get: (id) => (id === "shadowdark-extras" ? {
    active: true,
    api: { party: { list: () => [party] }, camping: {
      open: async () => ({ completed: true, pending: true, fed: {} }),
      dawn: async () => ({ completed: false, nothingPending: true }),
    } },
  } : null) };
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.party" };
  registerOverland();
  globalThis.fromUuidSync = partyUuids;
  dice.push(3, 2, 9, 1, 12);
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const draws = [{ hit: false }, { hit: true, encounter: { kind: "monster", name: "Wolf" } }];   // 14:00 misses; a wolf at 18:00
  globalThis.game.shadowdarkEnhancer.encounter.check = async () => draws.shift() ?? { hit: false };
  assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, stopped: true });
  const posted = [];
  globalThis.ChatMessage.create = async (m) => { posted.push(m.content); };
  dice.push(4);
  assert.deepEqual(await applyAction({ action: "resume" }, gm), { ok: true, stopped: false });
  globalThis.game.modules = { get: () => null };
  assert.ok(posted.some((c) => c.includes("SDE.travel.night.interrupted")), "the dawn says when the rest was interrupted");
  assert.ok(!posted.some((c) => c.includes("SDE.overland.camp.interrupted")), "and claims no CON roll");
});

// ── The weather rolls at a dawn the clock crosses (#294) ─────────────────────

const { crossings } = await import("../scripts/time/time-core.mjs");
/** Move the clock like a plain step, then let the module's time hook see what it crossed. */
async function step(to) {
  const from = globalThis.game.time.worldTime;
  globalThis.game.time.worldTime = to;
  await dawnWeather({ from, to, crossed: crossings(gregorian, from, to) });
}
const weatherRolls = () => rolled.filter((f) => f === "1d6" || f === "2d6kh").length;
const weatherCards = () => cards.filter((c) => c.content?.includes("sde-weather-card")).length;

test("a plain clock step over a dawn rolls the weather once; Start day and Make camp add none for that day (#294)", async () => {
  campWorld();
  dice.length = rolled.length = cards.length = 0;
  globalThis.ChatMessage.create = async (data) => { cards.push(data); };
  globalThis.game.time.worldTime = at(1301, 6, 21, 20);
  CrawlState._state = { ...CrawlState._state, mode: "overland" };
  dice.push(3);
  await step(at(1301, 6, 22, 8));
  assert.equal(weatherCards(), 1, "one weather card");
  assert.equal(weatherRolls(), 1);
  assert.equal(stored.overlandState.weather.roll, 3, "one roll stored");
  assert.equal(weatherNow(), "fair");

  dice.push(2, 9, 1, 12);                          // the day's check hours; no weather die is queued
  await applyAction({ action: "startDay", method: "walking" }, gm);
  assert.equal(weatherRolls(), 1, "Start day found the weather holding");
  dice.push(5);                                    // tomorrow's weather, at the camp's own dawn
  await applyAction({ action: "camp" }, gm);
  assert.equal(weatherRolls(), 2, "Make camp rolls its own dawn once, nothing more");
  assert.equal(weatherCards(), 2);
});

test("a step inside one day rolls nothing; across several dawns it rolls once; outside Overland nothing (#294)", async () => {
  campWorld();
  dice.length = rolled.length = cards.length = 0;
  globalThis.ChatMessage.create = async (data) => { cards.push(data); };
  CrawlState._state = { ...CrawlState._state, mode: "overland" };
  globalThis.game.time.worldTime = at(1301, 6, 21, 8);
  await step(at(1301, 6, 21, 20));
  assert.equal(weatherRolls(), 0, "no dawn inside the day");

  dice.push(4);
  await step(at(1301, 6, 25, 9));
  assert.equal(weatherRolls(), 1, "four dawns, one roll");
  assert.equal(weatherCards(), 1);

  CrawlState._state = { ...CrawlState._state, mode: "off" };
  await step(at(1301, 6, 27, 9));
  assert.equal(weatherRolls(), 1, "not in Overland mode: nothing");
});

test("a camp held or on its way keeps its dawn to itself (#294)", async () => {
  campWorld();
  dice.length = rolled.length = cards.length = 0;
  globalThis.ChatMessage.create = async (data) => { cards.push(data); };
  CrawlState._state = { ...CrawlState._state, mode: "overland" };
  stored.overlandState = { ...stored.overlandState, weather: null, camp: { party: null, interrupted: null, ate: true, until: at(1301, 6, 22, 6), lightsOut: true } };
  registerOverland();
  globalThis.game.time.worldTime = at(1301, 6, 21, 20);
  await step(at(1301, 6, 22, 8));
  assert.equal(weatherRolls(), 0);
  assert.equal(weatherCards(), 0);
  assert.ok(stored.overlandState.camp, "the camp is left as it was");
});

// ── Hex maps with no numbering (#298) ─────────────────────────────────────────

test("a move over a hex map with no numbering counts each hex entered, told apart by place", () => {
  const cell = 100;
  const grid = {
    getOffset: ({ x }) => ({ i: 0, j: Math.floor(x / cell) }),
    getDirectPath: ([a, b]) => {
      const from = Math.floor(a.x / cell), to = Math.floor(b.x / cell);
      const out = [];
      for (let j = from; j <= to; j++) out.push({ i: 0, j });
      return out;
    },
  };
  const doc = { getCenterPoint: ({ x }) => ({ x, y: 0 }) };
  const read = () => ({ num: null, terrain: null, features: [] });
  const steps = moveSteps(doc, grid, { x: 50 }, [{ x: 350, action: "move" }], read);
  assert.equal(steps.length, 3, "three hexes entered, though every hex reads the same and has no number");
  assert.equal(moveSteps(doc, grid, { x: 50 }, [{ x: 90, action: "move" }], read).length, 0, "a move within one hex enters none");
  const off = (o) => (o.j > 1 ? null : read());
  assert.equal(moveSteps(doc, grid, { x: 50 }, [{ x: 350, action: "move" }], off).length, 1, "the padding is not entered");
});

test("a move to a hex Extras describes records its terrain with no number; a plain hex records none, and both spend and clock", async () => {
  travellingDay();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const forest = { num: null, terrain: "forest", features: [] };
  assert.equal(await recordMove({ parent: null }, { x: 0, y: 0 }, { x: 100, y: 0 }, { cost: 2, blocked: null, steps: [{ hex: forest }] }), true);
  assert.equal(stored.overlandState.spent, 2);
  assert.deepEqual(stored.overlandState.hex, { num: null, terrain: "forest", region: null, features: [] });
  assert.equal(await recordMove({ parent: null }, { x: 100, y: 0 }, { x: 200, y: 0 }, { cost: 1, blocked: null, steps: [{ hex: { num: null, terrain: null, features: [] } }] }), true);
  assert.equal(stored.overlandState.spent, 3, "a plain hex costs the default point");
  assert.equal(stored.overlandState.hex, null, "and names no hex to check against: the check falls back to the party's own");
  assert.deepEqual(globalThis.game.time.advanced, [2 * 8 * 3600 / 5, 8 * 3600 / 5]);
});

// ── A changed day's weather reveals around the party through Extras' hex fog (#307) ──

const tick = () => new Promise((resolve) => setImmediate(resolve));
/** A world whose party token sits on `scene`, with a stubbed Extras hex API; returns the calls it saw. */
function revealWorld({ hex = true, fog = true, api = {}, token = true } = {}) {
  weatherWorld();
  const scene = { id: "scene1", grid: { isHexagonal: hex } };
  stored.overlandState = token ? { tokenUuid: "Scene.scene1.Token.tok1" } : {};
  registerOverland();
  globalThis.fromUuidSync = (uuid) => (uuid === "Scene.scene1.Token.tok1" ? { id: "tok1", parent: scene } : null);
  const calls = [];
  const hexApi = {
    isFogEnabled: (id) => { calls.push(["fog", id]); return fog; },
    revealFrom: async (sceneId, tokenId) => { calls.push(["reveal", sceneId, tokenId]); return { radius: 2, near: [], distant: [] }; },
    ...api,
  };
  globalThis.game.modules = { get: (id) => (id === "shadowdark-extras" ? { active: true, api: { hex: hexApi } } : null) };
  return calls;
}
const reveals = (calls) => calls.filter((c) => c[0] === "reveal");
test.afterEach(() => { globalThis.game.modules = { get: () => null }; globalThis.game.user.isGM = true; });

test("a manual weather roll reveals once, for the party token's own scene (#307)", async () => {
  const calls = revealWorld();
  dice.push(6);
  await applyAction({ action: "weather" }, gm);
  await tick();
  assert.deepEqual(reveals(calls), [["reveal", "scene1", "tok1"]]);
  assert.deepEqual(calls[0], ["fog", "scene1"], "the fog is asked about the token's scene");
  // Pressed again while today's holds: no change, no reveal.
  await applyAction({ action: "weather" }, gm);
  await tick();
  assert.equal(reveals(calls).length, 1);
  // A reroll is a change.
  dice.push(1);
  await applyAction({ action: "weather", reroll: true }, gm);
  await tick();
  assert.equal(reveals(calls).length, 2, "a storm reroll asks too: Extras adds and removes nothing then");
});

test("the dawn roll reveals once, however many dawns the step crossed (#307)", async () => {
  const calls = revealWorld();
  CrawlState._state = { ...CrawlState._state, mode: "overland" };
  globalThis.game.time.worldTime = at(1301, 6, 21, 20);
  dice.push(3);
  await step(at(1301, 6, 25, 9));
  await tick();
  assert.deepEqual(reveals(calls), [["reveal", "scene1", "tok1"]]);
});

test("no reveal on a player's client, with fog off, without Extras' functions, without a party token, or off a hex map (#307)", async () => {
  let calls = revealWorld();
  globalThis.game.user.isGM = false;
  dice.push(6);
  await applyAction({ action: "weather" }, gm);
  await tick();
  assert.equal(calls.length, 0, "a player's client asks nothing");
  globalThis.game.user.isGM = true;

  for (const [label, opts] of [
    ["fog off", { fog: false }],
    ["no revealFrom", { api: { revealFrom: undefined } }],
    ["no isFogEnabled", { api: { isFogEnabled: undefined } }],
    ["no party token", { token: false }],
    ["not a hex map", { hex: false }],
  ]) {
    calls = revealWorld(opts);
    dice.push(6);
    const res = await applyAction({ action: "weather" }, gm);
    await tick();
    assert.equal(res.ok, true, label);
    assert.equal(reveals(calls).length, 0, label);
  }

  revealWorld();
  globalThis.game.modules = { get: () => null };   // Extras absent
  dice.push(6);
  assert.equal((await applyAction({ action: "weather" }, gm)).ok, true);
  await tick();
});

test("native travel Party owner opens camp setup without any SDX provider", async () => {
  travelling(["mine"]);
  const lookup = globalThis.fromUuidSync, modules = globalThis.game.modules;
  const api = globalThis.game.shadowdarkEnhancer;
  const party = { id: "native", uuid: "Actor.native", type: "NPC", flags: { "shadowdark-enhancer": { party: true, camping: { id: "camp", phase: "setup" } } }, ...owner("player1") };
  let opened = 0;
  globalThis.game.modules = { get: () => null };
  globalThis.game.shadowdarkEnhancer = { ...api, camping: { open: p => { assert.equal(p, party); opened++; } } };
  globalThis.fromUuidSync = uuid => uuid === "Scene.s.Token.native" ? { actor: party } : null;
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.native" };
  registerOverland();
  try {
    const reply = await applyAction({ action: "camp", partyId: party.id }, { id: "player1", isGM: false });
    assert.deepEqual(reply, { ok: true, setup: true });
    assert.equal(opened, 0, "the answering GM tab opens nothing: the presser does (#440 review)"); assert.equal(overlandState().camp, null);
  } finally {
    globalThis.fromUuidSync = lookup; globalThis.game.modules = modules; globalThis.game.shadowdarkEnhancer = api;
  }
});

test("a Party owner pressing Make camp under a held encounter is not sent to the crawl bar they cannot see", async () => {
  travelling(["mine"]);
  const lookup = globalThis.fromUuidSync, modules = globalThis.game.modules;
  const party = { id: "native", uuid: "Actor.native", type: "NPC", flags: { "shadowdark-enhancer": { party: true } }, ...owner("player1") };
  globalThis.game.modules = { get: () => null };
  globalThis.fromUuidSync = uuid => uuid === "Scene.s.Token.native" ? { actor: party } : null;
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.native", pending: { until: 1, reason: "camp" } };
  registerOverland();
  try {
    assert.deepEqual(await applyAction({ action: "camp", partyId: party.id }, { id: "player1", isGM: false }), { ok: false, error: "SDE.overland.notify.campPending" });
    assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: false, error: "SDE.overland.notify.pending" }, "the GM keeps the instruction that names Continue");
  } finally {
    globalThis.fromUuidSync = lookup; globalThis.game.modules = modules;
  }
});

test("the bar's Make camp only reopens the window when the tasks are done; Night in the window, which names the party, runs the night", async () => {
  travelling(["mine"]);
  const lookup = globalThis.fromUuidSync, modules = globalThis.game.modules;
  const api = globalThis.game.shadowdarkEnhancer;
  const party = { id: "native", uuid: "Actor.native", type: "NPC", flags: { "shadowdark-enhancer": { party: true, camping: { id: "camp", phase: "awaitingRest", day: null } } }, ...owner("player1") };
  let opened = 0;
  globalThis.game.modules = { get: () => null };
  globalThis.game.shadowdarkEnhancer = { ...api, camping: { open: () => { opened++; } } };
  globalThis.fromUuidSync = uuid => uuid === "Scene.s.Token.native" ? { actor: party } : null;
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.native" };
  registerOverland();
  const before = globalThis.game.time.worldTime;
  try {
    assert.deepEqual(await applyAction({ action: "camp" }, gm), { ok: true, setup: true });
    assert.deepEqual([opened, globalThis.game.time.worldTime, overlandState().camp], [0, before, null], "the GM tab that answers opens no window");
    assert.deepEqual(await makeCamp(), { ok: true, setup: true });
    assert.deepEqual([opened, globalThis.game.time.worldTime, overlandState().camp], [1, before, null], "the client that pressed opens it; no night, no clock");
  } finally {
    globalThis.fromUuidSync = lookup; globalThis.game.modules = modules; globalThis.game.shadowdarkEnhancer = api;
  }
});

test("a held encounter is the GM's to clear: a Party owner's Resume clock is refused on every route, the GM's goes through", async () => {
  travelling(["mine"]);
  const party = { id: "native", uuid: "Actor.native", type: "NPC", flags: { "shadowdark-enhancer": { party: true } }, ...owner("player1") };
  actors[party.uuid] = party;
  stored.overlandState = { ...stored.overlandState, camp: { party: party.uuid, executor: "native" },
    encounter: { at: 1, half: "night", chance: 1, kind: "monster", name: "Wolf", chain: [], also: [] } };
  registerOverland();
  try {
    assert.deepEqual(await applyAction({ action: "resume" }, { id: "player1", isGM: false }),
      { ok: false, error: "SDE.overland.notify.encounterGm" }, "a macro or the API cannot step past the bar's own check");
    assert.equal(overlandState().encounter?.name, "Wolf", "the encounter is still held");
    assert.deepEqual(await applyAction({ action: "resume" }, gm), { ok: true });
    assert.equal(overlandState().encounter, null);
  } finally { delete actors[party.uuid]; }
});

test("a throwing Extras never breaks the weather write (#307)", async () => {
  for (const api of [
    { revealFrom: () => { throw new Error("sync"); } },
    { revealFrom: async () => { throw new Error("async"); } },
    { isFogEnabled: () => { throw new Error("fog"); } },
  ]) {
    revealWorld({ api });
    dice.push(6);
    const res = await applyAction({ action: "weather" }, gm);
    await tick();
    assert.equal(res.ok, true);
    assert.equal(stored.overlandState.weather.kind, "excellent");
    assert.equal(cards.length, 1, "the card is still posted");
  }
});

test("fast travel: the GM jumps the party with nothing priced, no time and no dice; a player cannot", async () => {
  travellingDay();
  stored.overlandState = { members: [], foraged: [], day: null, tokenUuid: "Scene.s.Token.t" };
  registerOverland();
  const updates = [];
  const grid = {
    isHexagonal: true, getTopLeftPoint: (o) => ({ x: o.i * 100, y: o.j * 100 }), getDirectPath: (pts) => pts,
  };
  const doc = {
    id: "t", uuid: "Scene.s.Token.t", _source: { x: 0, y: 0, elevation: 0 }, getCenterPoint: (p) => p,
    parent: { grid, getFlag: () => undefined },
    async update(data, options) { updates.push({ data, options }); },
  };
  globalThis.fromUuidSync = (uuid) => (uuid === doc.uuid ? doc : null);
  const rolls = rolled.length;
  assert.equal((await applyAction({ action: "fastTravel", i: 3, j: 2 }, { id: "player1", isGM: false })).ok, false);
  assert.equal(updates.length, 0, "a player moves nothing");
  const res = await applyAction({ action: "fastTravel", i: 3, j: 2 }, gm);
  assert.equal(res.ok, true);
  assert.deepEqual(updates[0].data, { x: 300, y: 200 });
  assert.equal(updates[0].options["shadowdark-enhancer"].fastTravel, true, "flagged so Overland doesn't price it");
  assert.equal(stored.overlandState.spent, 0, "no points spent");
  assert.deepEqual(globalThis.game.time.advanced, [], "no time passes");
  assert.equal(rolled.length, rolls, "no dice rolled");
  assert.equal((await applyAction({ action: "fastTravel", i: "x", j: 2 }, gm)).ok, false, "a bad hex is refused");
  stored.overlandState = { ...stored.overlandState, pending: { until: globalThis.game.time.worldTime + 60, reason: "move" } };
  registerOverland();
  assert.equal((await applyAction({ action: "fastTravel", i: 1, j: 1 }, gm)).ok, false, "a held encounter refuses it");
  assert.equal(updates.length, 1);
});

// ── The session boundary of travel (#423 review) ──────────────────────────────

test("Start from nothing and End travel are the session's two boundaries, from the bar and the clock alike", async () => {
  const { startOverland, endOverland } = await import("../scripts/overland/overland.mjs");
  const fired = [];
  const { callAll } = globalThis.Hooks;
  globalThis.Hooks.callAll = (name) => { fired.push(name.replace("shadowdark-enhancer.", "")); };
  const token = { actor: { id: "npc", type: "NPC" }, document: { uuid: "Scene.s.Token.npc" } };
  globalThis.canvas = { grid: { isHexagonal: true }, scene: {}, tokens: { placeables: [token], controlled: [token] } };
  try {
    stored.overlandState = {};
    registerOverland();
    CrawlState._state = { ...CrawlState._state, mode: "off" };
    assert.equal(await startOverland(), true);
    assert.deepEqual(fired.filter((n) => n.startsWith("crawl")), ["crawlStart"], "Start from off opens the session prompt");
    assert.equal(await endOverland(), true);
    assert.deepEqual(fired.filter((n) => n.startsWith("crawl")), ["crawlStart", "crawlEnd"], "End travel closes it");
    fired.length = 0;
    CrawlState._state = { ...CrawlState._state, mode: "crawl" };
    assert.equal(await startOverland(), true);
    assert.deepEqual(fired.filter((n) => n.startsWith("crawl")), [], "a running crawl that becomes travel keeps its session");
  } finally {
    globalThis.Hooks.callAll = callAll;
    delete globalThis.canvas;
  }
});

test("Automatic foraging off: the day's first move forages no one, and Forage still works", async () => {
  campWorld();
  stored.overlandAutoForage = false;
  try {
    dice.push(3);
    await applyAction({ action: "startDay", method: "walking" }, gm);
    await recordMove({ parent: null }, { x: 0, y: 0 }, { x: 100, y: 0 }, { cost: 1, blocked: null, steps: [{ hex: { num: 7 } }] });
    await settle();
    assert.deepEqual(statRolls, [], "no one is rolled for");
    assert.deepEqual(stored.overlandState.foraged ?? [], []);
    statResults.push({ success: true });
    assert.equal((await applyAction({ action: "forage", actorId: "mine" }, { id: "player1", isGM: false })).ok, true);
    await settle();
    assert.deepEqual(statRolls.map((r) => r.id), ["mine"]);
  } finally {
    delete stored.overlandAutoForage;
  }
});

test("Auto travel's day start is refused, GM side, while an encounter is held, exactly as Resume clock is (#551 review)", async () => {
  travellingDay();
  stored.overlandState = { ...stored.overlandState, auto: true, day: null,
    encounter: { at: 1, half: "day", chance: 1, kind: "monster", name: "Wolf", chain: [], also: [] } };
  registerOverland();
  assert.deepEqual(await applyAction({ action: "autoDay" }, gm), { ok: false, error: "SDE.overland.notify.pending" });
  assert.deepEqual([overlandState().day, overlandState().encounter?.name], [null, "Wolf"], "no day opened, the encounter still held");
});

test("bounce banners: quiet only for the automatic walk's own tagged moves, never for a drag while Auto is on (#551 review)", async () => {
  travellingDay();
  dice.push(3);
  await applyAction({ action: "startDay", method: "walking" }, gm);
  stored.overlandState = { ...stored.overlandState, auto: true };
  registerOverland();
  const warned = [], warn = globalThis.ui.notifications.warn;
  globalThis.ui.notifications.warn = (m) => warned.push(m);
  try {
    const doc = { id: "t", parent: null, update: async () => {} };
    const tooDear = { cost: 9, blocked: null, steps: [{ hex: { num: 7 } }] };
    assert.equal(await recordMove(doc, { x: 0, y: 0 }, { x: 100, y: 0 }, tooDear), false);
    assert.deepEqual(warned, ["SDE.overland.notify.bounce"], "a drag is told why");
    assert.equal(await recordMove(doc, { x: 0, y: 500 }, { x: 100, y: 500 }, tooDear, undefined, undefined, true), false);
    assert.equal(warned.length, 1, "the walk explains its own stop");
  } finally { globalThis.ui.notifications.warn = warn; }
});

test("a socket notice shows only the fixed forage key, never another string or its data (#551 review)", () => {
  travelling(["mine"]);
  let handler = null;
  const socket = globalThis.game.socket, user = globalThis.game.user;
  globalThis.game.socket = { emit() {}, on: (name, fn) => { handler = fn; } };
  registerOverland();
  const warned = [], warn = globalThis.ui.notifications.warn;
  globalThis.ui.notifications.warn = (m) => warned.push(m);
  globalThis.game.user = { id: "player1", isGM: false };
  try {
    handler({ type: "notice", key: "SDE.overland.notify.notPartyOwner", data: { name: "the GM" } });
    handler({ type: "notice", key: "SDE.overland.notify.forageImpossible", data: { x: 1 } });
    assert.deepEqual(warned, ["SDE.overland.notify.forageImpossible"]);
  } finally { globalThis.ui.notifications.warn = warn; globalThis.game.socket = socket; globalThis.game.user = user; }
});

test("an autoDays socket message shows only a whole number of days and a known halt (#551 review)", () => {
  travelling(["mine"]);
  let handler = null;
  const socket = globalThis.game.socket, user = globalThis.game.user;
  globalThis.game.socket = { emit() {}, on: (name, fn) => { handler = fn; } };
  registerOverland();
  const shown = [], info = globalThis.ui.notifications.info, format = globalThis.game.i18n.format;
  globalThis.ui.notifications.info = (m) => shown.push(m);
  globalThis.game.i18n.format = (k, d) => `${k} ${d?.days ?? ""}`;
  globalThis.game.user = { id: "player1", isGM: false };
  try {
    handler({ type: "autoDays", days: "9999 <b>days</b>", halted: null });
    handler({ type: "autoDays", days: 2.7, halted: "the GM says" });
    handler({ type: "autoDays", days: 3, halted: "storm" });
    handler({ type: "autoDays", days: "1e400", halted: null });
    assert.deepEqual(shown, ["SDE.route.autoDays 0", "SDE.route.autoNoWalk 3", "SDE.route.autoDays 14"]);
  } finally {
    globalThis.ui.notifications.info = info; globalThis.game.i18n.format = format;
    globalThis.game.socket = socket; globalThis.game.user = user;
  }
});

test("a destination that never opens reads as its ground, not as the storm, in a harsh storm (#551 review)", async () => {
  campWorld({ climate: { harsh: "storm" } });
  dice.push(1, 12, 12, 12, 12);                    // a stormy dawn, in a climate harsh in storms
  await applyAction({ action: "startDay", method: "walking" }, gm);
  assert.equal(stored.overlandState.weather.kind, "stormy");
  const scene = { id: "s", grid: { isHexagonal: true, getCenterPoint: () => ({ x: 0, y: 0 }) }, getFlag: () => null };
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.t" };
  registerOverland();
  globalThis.fromUuidSync = (uuid) => (uuid === "Scene.s.Token.t" ? { parent: scene } : null);
  const journal = globalThis.game.journal;
  globalThis.game.journal = { getName: () => ({ flags: { "shadowdark-extras": { hexData: { s: { "3_0": { terrain: "lake" }, "4_0": { terrain: "plains" } } } } } }) };
  globalThis.game.shadowdarkEnhancer.rules.terrainCost = (terrain) => (terrain === "lake" ? Infinity : 1);
  try {
    assert.equal(await travelBlocked({ i: 3, j: 0 }), "terrain");
    assert.equal(await travelBlocked({ i: 4, j: 0 }), "storm");
  } finally { globalThis.game.journal = journal; }
});

test("a destination whose terrain the rules do not know is walkable, as a move prices it (#551 review)", async () => {
  campWorld({ climate: { harsh: "storm" } });
  dice.push(1, 12, 12, 12, 12);                    // a stormy dawn, in a climate harsh in storms
  await applyAction({ action: "startDay", method: "walking" }, gm);
  const scene = { id: "s", grid: { isHexagonal: true, getCenterPoint: () => ({ x: 0, y: 0 }) }, getFlag: () => null };
  stored.overlandState = { ...stored.overlandState, tokenUuid: "Scene.s.Token.t" };
  registerOverland();
  globalThis.fromUuidSync = (uuid) => (uuid === "Scene.s.Token.t" ? { parent: scene } : null);
  const journal = globalThis.game.journal;
  globalThis.game.journal = { getName: () => ({ flags: { "shadowdark-extras": { hexData: { s: { "5_0": { terrain: "swampland" } } } } } }) };
  globalThis.game.shadowdarkEnhancer.rules.terrainCost = () => null;
  try {
    assert.equal(await travelBlocked({ i: 5, j: 0 }), "storm");   // the storm waits, the ground is not "never"
  } finally { globalThis.game.journal = journal; }
});

// ── Boarding a ship (#602) ───────────────────────────────────────────────────────

/** Two scenes on a square-ish grid of 100 px cells, a party and a ship with tokens on them. */
function shipWorld() {
  const M = "shadowdark-enhancer";
  const actorsById = {};
  const actor = (id, type, extra = {}) => (actorsById[id] = {
    id, uuid: `Actor.${id}`, type, name: id, flags: { [M]: {} },
    getFlag(_m, k) { return this.flags[M][k]; },
    async setFlag(_m, k, v) { this.flags[M][k] = v; },
    async unsetFlag(_m, k) { delete this.flags[M][k]; },
    testUserPermission: (u) => u.id === "owner",
    ...extra,
  });
  const party = actor("crew", "NPC");
  party.flags[M].party = true;
  const ship = actor("gull", BOAT_TYPE, {
    system: { speed: 4 }, prototypeToken: { texture: { src: "gull.webp" } },
    async getTokenDocument(data) { return { width: 1, height: 1, toObject: () => ({ actorId: "gull", width: 1, height: 1, ...data }) }; },
  });
  const scenes = {};
  const scene = (id) => {
    const sc = scenes[id] = {
      id, tokens: Object.defineProperty([], "contents", { get() { return [...this]; } }), created: [],
      grid: { isHexagonal: false, sizeX: 100, sizeY: 100, getOffset: ({ x, y }) => ({ i: Math.floor(y / 100), j: Math.floor(x / 100) }),
        testAdjacency: (a, b) => Math.abs(a.i - b.i) <= 1 && Math.abs(a.j - b.j) <= 1 },
      async updateEmbeddedDocuments(_t, rows) { for (const r of rows) Object.assign(sc.tokens.find((t) => t.id === r._id), r); },
      async createEmbeddedDocuments(_t, rows) { for (const r of rows) { sc.created.push(r); token(sc, `new${sc.created.length}`, r.actorId, r.x / 100, r.y / 100, r.hidden); } },
    };
    return sc;
  };
  const token = (sc, id, actorId, j, i, hidden = false) => {
    const tok = {
      id, uuid: `Scene.${sc.id}.Token.${id}`, actorId, parent: sc, x: j * 100, y: i * 100, width: 1, height: 1, hidden,
      getCenterPoint() { return { x: this.x + 50, y: this.y + 50 }; },
      async update(d) { Object.assign(this, d); },
      async delete() { sc.tokens.splice(sc.tokens.indexOf(tok), 1); },
    };
    sc.tokens.push(tok);
    return tok;
  };
  const hexes = scene("hexes"), town = scene("town");
  Object.assign(globalThis.game, {
    actors: { get: (id) => actorsById[id] ?? actors[id] ?? null, filter: () => [], contents: Object.values(actorsById) },
    scenes: { get: (id) => scenes[id] ?? null, find: (fn) => Object.values(scenes).find(fn), [Symbol.iterator]: function* () { yield* Object.values(scenes); } },
  });
  globalThis.fromUuidSync = (uuid) => {
    const [kind, a, , b] = uuid.split(".");
    if (kind === "Actor") return Object.values(actorsById).find((x) => x.uuid === uuid) ?? null;
    return scenes[a]?.tokens.find((t) => t.id === b) ?? null;
  };
  stored.overlandState = {};
  registerOverland();
  return { party, ship, hexes, town, token };
}
const board = (w, sceneId, user = gm) => applyAction({ action: "board", partyId: "crew", boatUuid: w.ship.uuid, sceneId }, user);
const disembark = (sceneId, user = gm) => applyAction({ action: "disembark", partyId: "crew", sceneId }, user);

test("boarding hides the ship's token and remembers it; disembarking brings it to the party's hex", async () => {
  const w = shipWorld();
  w.token(w.hexes, "p", "crew", 5, 5);
  const shipTok = w.token(w.hexes, "s", "gull", 6, 5);
  assert.equal((await board(w, "hexes")).ok, true);
  assert.equal(w.party.getFlag("", "aboard"), "Actor.gull");
  assert.equal(shipTok.hidden, true);
  assert.deepEqual(w.party.getFlag("", "aboardHidden"), ["Scene.hexes.Token.s"]);
  assert.equal((await disembark("hexes")).ok, true);
  assert.equal(w.party.getFlag("", "aboard"), undefined);
  assert.equal(w.party.getFlag("", "aboardHidden"), undefined);
  assert.deepEqual([shipTok.hidden, shipTok.x, shipTok.y], [false, 500, 500], "visible, on the party's hex");
  assert.equal(w.hexes.created.length, 0, "no second ship");
});

test("Disembark while looking at another scene lands the ship where the party token is (#605 review)", async () => {
  const w = shipWorld();
  w.token(w.hexes, "p", "crew", 5, 5);
  const shipTok = w.token(w.hexes, "s", "gull", 6, 5);
  await board(w, "hexes");
  assert.equal((await disembark("town")).ok, true, "the GM is looking at the town");
  assert.deepEqual([shipTok.hidden, shipTok.x, shipTok.y], [false, 500, 500], "brought back on the hex map, not left hidden");
  assert.equal(w.town.created.length + w.hexes.created.length, 0, "and nothing made");
});

test("a party that went to another scene takes the ship with it: one ship, not a hidden one and a new one (#605 review)", async () => {
  const w = shipWorld();
  const p = w.token(w.hexes, "p", "crew", 5, 5);
  w.token(w.hexes, "s", "gull", 6, 5);
  await board(w, "hexes");
  await p.delete();
  w.token(w.town, "p2", "crew", 2, 3);
  await disembark("hexes");
  assert.equal(w.hexes.tokens.filter((t) => t.actorId === "gull").length, 0, "the hidden token left with the ship");
  const landed = w.town.tokens.filter((t) => t.actorId === "gull");
  assert.deepEqual(landed.map((t) => [t.hidden, t.x, t.y]), [[false, 200, 300]], "one ship, visible, on the party's hex");
});

test("with no party token anywhere, Disembark brings back what boarding hid, where it was", async () => {
  const w = shipWorld();
  const p = w.token(w.hexes, "p", "crew", 5, 5);
  const shipTok = w.token(w.hexes, "s", "gull", 6, 5);
  await board(w, "hexes");
  await p.delete();
  await disembark("hexes");
  assert.deepEqual([shipTok.hidden, shipTok.x], [false, 600]);
});

test("boarding is refused too far from the ship's token, twice, or to a player who doesn't own the party; no token: anywhere", async () => {
  const w = shipWorld();
  w.token(w.hexes, "p", "crew", 5, 5);
  const far = w.token(w.hexes, "s", "gull", 9, 5);
  assert.equal((await board(w, "hexes")).ok, false, "four hexes off");
  assert.equal(far.hidden, false);
  assert.equal((await board(w, "hexes", { id: "player2", isGM: false })).ok, false, "not the party's owner");
  assert.equal((await board(w, "town", { id: "owner", isGM: false })).ok, true, "no ship token in the town: boarded by its owner");
  assert.equal(far.hidden, false, "a token on another scene is not hidden");
  assert.equal((await board(w, "town")).ok, false, "already aboard");
});
