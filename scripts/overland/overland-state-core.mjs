/**
 * Shadowdark Enhancer — Overland travel state, the pure half (#229).
 *
 * One travel state per world (docs/plans/overland.md §2, decided 2026-09-26),
 * stored in the `overlandState` world setting and written only by the active
 * GM (overland.mjs). This file holds its shape, normalization and reducers, so
 * they are testable in Node, the same split as crawl-state-core.mjs.
 *
 * O3 owns the token, members, method and the hex, and O4 the weather (#230).
 * The day's budget and the clock (#231), encounter checks (#232) and forage
 * and rations (#233) fill their fields later. Each field is here with its
 * default, so those pieces add behaviour, not shape.
 */

export const OVERLAND_VERSION = 1;
export const METHODS = ["walking", "mounted", "sailing"];
export const WEATHER_RULES = ["western", "core"];
export const WEATHER_KINDS = ["stormy", "fair", "excellent"];
/** A travel day is 8 hours of movement (decided, Q3: the boat's "hexes per 8-hour day"). */
export const TRAVEL_DAY_HOURS = 8;
/** A pushed day has half as many points again, at the same rate (§5.1). */
export const PUSH = 1.5;

/** What a different party does not inherit from the one before it: the open day, its checks, camp and forage, its hex, a Safe rest's shelter. */
const NEW_PARTY_RESETS = ["day", "pushed", "base", "budget", "spent", "pointSeconds", "checks", "pending", "encounter", "camp", "sheltered", "foraged", "boatUuid", "hex", "autoGoal"];

/** @returns {object} a fresh travel state: no token, no day open */
export function defaultOverlandState() {
  return {
    _v: OVERLAND_VERSION,
    tokenUuid: null,      // the travel token (§2.1, Q5)
    members: [],          // actor ids: who eats, forages and rolls the underground check
    mounts: 0,            // mounts to feed
    day: null,            // worldTime of the open travel day's dawn; null: no day open
    method: "walking",    // rules.hexesPerDay(method)
    boatUuid: null,       // aboard a boat actor, its speed is the budget
    pushed: false,        // today's pace: pushing or not, fixed at dawn from `pace`
    pace: "normal",       // the standing pace, "normal" or "push": holds every dawn until changed (#257)
    auto: false,          // auto travel: a clicked route runs over days, camping and starting each dawn by itself (GM)
    autoGoal: null,       // {i, j}: the destination the automatic journey is going to, kept so Travel > Resume auto can pick it up after a stop
    base: 0,              // today's hexes at a normal pace (the method's, or the boat's speed)
    budget: 0,            // the day's points, fixed at dawn
    spent: 0,             // points spent; hexes left = budget - spent
    pointSeconds: 0,      // clock seconds per point, fixed at dawn (#231)
    weather: null,        // {kind, roll, rule, until, advantageNext, advantage, days} (#230)
    checks: [],           // the day's encounter checks, {half, at, chance, rolled, hit} (#232)
    pending: null,        // {until, reason}: an advance stopped by a hit, waiting for Resume clock (#232)
    encounter: null,      // what a quiet check that hit drew, for the GMs' panel until Resume clock (#257)
    camp: null,           // tonight's camp (#257): {party, interrupted, ate, until, lightsOut}: the uuid of the Extras party actor keeping its rest for the dawn, or null; when a creature woke it; the rations were eaten at camp; when it breaks; its lights are out
    sheltered: false,     // after a Safe rest, until the party moves: no encounter check rolls, the ones that fall due are passed
    foraged: [],          // actor ids that foraged today (#233)
    hex: null,            // {num, terrain, region, features}: the travel token's last hex
  };
}

const str = (v) => (typeof v === "string" && v ? v : null);
const int = (v, min = 0) => (Number.isFinite(Number(v)) ? Math.max(min, Math.trunc(Number(v))) : min);
const ids = (v) => [...new Set((Array.isArray(v) ? v : []).filter((id) => typeof id === "string" && id))];
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? { ...v } : null);
/** A grid offset, or null. The automatic journey's saved destination. */
const offsetOf = (v) => (obj(v) && Number.isFinite(v.i) && Number.isFinite(v.j) ? { i: Math.trunc(v.i), j: Math.trunc(v.j) } : null);

/** A stored encounter check, or null when it isn't one. Its chance is the one it rolled at: none until rolled (#257). */
function checkOf(v) {
  if (!obj(v) || !Number.isFinite(v.at)) return null;
  return {
    half: v.half === "night" ? "night" : "day",
    at: v.at,
    chance: v.rolled === true ? Math.min(6, int(v.chance, 1)) : null,
    rolled: v.rolled === true,
    hit: typeof v.hit === "boolean" ? v.hit : null,
  };
}

/** A stored stopped advance, or null. */
const pendingOf = (v) => (obj(v) && Number.isFinite(v.until) ? { until: v.until, reason: str(v.reason) } : null);

const num = (v) => (Number.isFinite(v) ? v : null);
/** A table the encounter's chain went through ({name, formula, roll}), or the category between ({category}). */
const linkOf = (v) => {
  if (!obj(v)) return null;
  return typeof v.category === "string" ? { category: v.category } : { name: str(v.name), formula: str(v.formula), roll: num(v.roll) };
};

/**
 * A held encounter (encounter-draw.mjs drawEncounter, with the check that hit:
 * its hour, half and chance), or null.
 */
function encounterOf(v) {
  if (!obj(v) || !Number.isFinite(v.at)) return null;
  return {
    id: str(v.id),
    at: v.at,
    half: v.half === "night" ? "night" : "day",
    chance: Math.min(6, int(v.chance, 1)),
    kind: ["monster", "flavor"].includes(v.kind) ? v.kind : "empty",
    poi: v.poi === true,
    noTable: v.noTable === true,
    interrupts: v.interrupts === true,
    uuid: str(v.uuid), name: str(v.name), img: str(v.img), text: str(v.text), html: str(v.html), via: str(v.via),
    count: num(v.count), countFormula: str(v.countFormula),
    distanceRoll: num(v.distanceRoll), activityRoll: num(v.activityRoll), reactionRoll: num(v.reactionRoll),
    chain: Array.isArray(v.chain) ? v.chain.map(linkOf).filter(Boolean) : [],
    also: Array.isArray(v.also)
      ? v.also.filter(obj).map((a) => ({ name: str(a.name), formula: str(a.formula), roll: num(a.roll), text: str(a.text) })) : [],
  };
}

/**
 * Tonight's camp, or null: the uuid of the Extras party actor keeping its rest for the dawn, the hour a creature
 * interrupted it, whether it ate at camp, when it breaks (null for a camp from before its end was kept), and whether
 * its lights are out.
 */
const campOf = (v) => (obj(v) ? {
  party: str(v.party), interrupted: Number.isFinite(v.interrupted) ? v.interrupted : null, ate: v.ate === true,
  until: Number.isFinite(v.until) ? v.until : null, lightsOut: v.lightsOut === true,
  ...(v.executor === "native" ? { executor: "native", campId: str(v.campId), day: num(v.day) } : {}),
} : null);

/** A stored weather, or null when it isn't one. */
function weatherOf(v) {
  if (!obj(v) || !WEATHER_KINDS.includes(v.kind)) return null;
  return {
    kind: v.kind,
    roll: int(v.roll, 1),
    rule: WEATHER_RULES.includes(v.rule) ? v.rule : WEATHER_RULES[0],
    until: Number.isFinite(v.until) ? v.until : 0,
    advantageNext: v.advantageNext === true,
    advantage: v.advantage === true,
    days: Number.isInteger(v.days) && v.days > 0 ? v.days : null,
  };
}

/**
 * Coerce anything (a legacy or malformed setting) into a well-formed state.
 * Unknown fields are dropped; idempotent.
 * @param {*} value
 * @returns {object}
 */
export function normalizeOverlandState(value) {
  const base = defaultOverlandState();
  if (!value || typeof value !== "object" || Array.isArray(value)) return base;
  const hex = obj(value.hex);
  return {
    _v: OVERLAND_VERSION,
    tokenUuid: str(value.tokenUuid),
    members: ids(value.members),
    mounts: int(value.mounts),
    day: Number.isFinite(value.day) ? value.day : null,
    method: METHODS.includes(value.method) ? value.method : base.method,
    boatUuid: str(value.boatUuid),
    pushed: value.pushed === true,
    pace: value.pace === "push" ? "push" : "normal",
    auto: value.auto === true,
    autoGoal: offsetOf(value.autoGoal),
    base: int(value.base),
    budget: int(value.budget),
    spent: int(value.spent),
    pointSeconds: int(value.pointSeconds),
    weather: weatherOf(value.weather),
    checks: Array.isArray(value.checks) ? value.checks.map(checkOf).filter(Boolean) : [],
    pending: pendingOf(value.pending),
    encounter: encounterOf(value.encounter),
    camp: campOf(value.camp),
    sheltered: value.sheltered === true,
    foraged: ids(value.foraged),
    // A map with no numbering (Extras' records, #298) has a hex with a terrain and no number.
    hex: hex && (Number.isInteger(hex.num) || str(hex.terrain))
      ? { num: Number.isInteger(hex.num) ? hex.num : null, terrain: str(hex.terrain), region: str(hex.region), features: ids(hex.features) }
      : null,
  };
}

// ── Reducers: each returns {state, changed} ────────────────────────────────

/**
 * Start (or resume) travel with this token and these members. An open day is
 * kept, so ending and restarting travel mid-day loses nothing (§4.3).
 * @param {object} state
 * @param {{tokenUuid:string, members:string[], method?:string, sameParty?:boolean}} opts
 * `sameParty` true: the token changed but the travelling actor did not (recreated, or on another scene), so the day stays.
 */
export function startTravel(state, { tokenUuid, members, method, sameParty } = {}) {
  // A different party takes over (a West March table): its day starts over. Time need not be exact between groups.
  const fresh = defaultOverlandState(), switched = !!tokenUuid && !!state.tokenUuid && tokenUuid !== state.tokenUuid && sameParty !== true;
  if (switched) state = { ...state, ...Object.fromEntries(NEW_PARTY_RESETS.map((key) => [key, fresh[key]])) };
  const next = normalizeOverlandState({
    ...state,
    tokenUuid: tokenUuid ?? state.tokenUuid,
    members: members ?? state.members,
    method: method ?? state.method,
  });
  return { state: next, changed: JSON.stringify(next) !== JSON.stringify(state) };
}

/** The travel token stands in this hex now. Kept across scene changes. */
export function setHex(state, hex) {
  const next = normalizeOverlandState({ ...state, hex });
  return { state: next, changed: JSON.stringify(next.hex) !== JSON.stringify(state.hex) };
}

/** Remember (or clear) the automatic journey's destination, for Travel > Resume auto after a stop. */
export function setAutoGoal(state, goal) {
  const next = normalizeOverlandState({ ...state, autoGoal: goal });
  return { state: next, changed: JSON.stringify(next.autoGoal) !== JSON.stringify(state.autoGoal) };
}

/** Record that a member foraged today. The check itself is #233's. */
export function recordForage(state, actorId) {
  if (state.foraged.includes(actorId)) return { state, changed: false };
  return { state: { ...state, foraged: [...state.foraged, actorId] }, changed: true };
}

/** Today's weather is this one (a roll, or a reroll replacing it). */
export function setWeather(state, weather) {
  const next = normalizeOverlandState({ ...state, weather });
  return { state: next, changed: JSON.stringify(next.weather) !== JSON.stringify(state.weather) };
}

/**
 * Open a travel day at `now` (§5.1 step 3): the method, the push and the
 * budget are fixed here, and so is the clock rate, so a rules edit mid-day
 * changes nothing. The day's forage starts over, its encounter checks are
 * `checks` (dayChecks), and any stopped advance is dropped. `base` is
 * rules.hexesPerDay(method), or the boat's speed; `mounts`, the mounts that
 * eat at camp (partyMethod).
 * @param {{now:number, method:string, pushed:boolean, base:number, boatUuid?:string|null,
 *   hourSeconds?:number, checks?:object[], mounts?:number}} day
 */
export function openDay(state, { now, method, pushed, base, boatUuid = null, hourSeconds = 3600, checks = [], mounts = state.mounts }) {
  const next = normalizeOverlandState({
    ...state, mounts,
    day: now, method, pushed: !!pushed, boatUuid: method === "sailing" ? boatUuid : null,
    base, budget: dayBudget(base, pushed), spent: 0, pointSeconds: pointSeconds(base, hourSeconds),
    foraged: [], checks, pending: null, encounter: null, camp: null,
  });
  return { state: next, changed: true };
}

/**
 * The night is over (§5.5 step 4): no day is open until the GM starts the
 * next one, the push is reset, and the day's forage and checks are done with.
 */
export function closeDay(state) {
  const next = normalizeOverlandState({
    ...state, day: null, pushed: false, base: 0, budget: 0, spent: 0, checks: [], foraged: [], pending: null, encounter: null, camp: null,
  });
  return { state: next, changed: true };
}

/** Check `index` was rolled at `chance` in 6, and hit or not. */
export function markCheck(state, index, hit, chance) {
  const checks = state.checks.map((c, i) => (i === index ? { ...c, rolled: true, hit: !!hit, chance } : c));
  return { state: normalizeOverlandState({ ...state, checks }), changed: true };
}

/** An advance stopped by a hit waits here for Resume clock; null clears it. */
export function setPending(state, pending) {
  const next = normalizeOverlandState({ ...state, pending });
  return { state: next, changed: JSON.stringify(next.pending) !== JSON.stringify(state.pending) };
}

/**
 * When camp breaks: dawn, or the last unrolled night check if it falls later (a summer sunrise at 04:30
 * comes before a 05:00 check). Only this night's checks count: `nightEnd` is the 06:00 that closes the
 * night half, and a night check after it belongs to a later evening. A day opened before dawn has its
 * night checks that evening, and a camp must not wait out the day for them.
 * @param {number} dawn  the next sunrise
 * @param {number[]} nights  the unrolled night checks' times
 * @param {number} nightEnd  the next 06:00
 */
export const campEndAt = (dawn, nights, nightEnd) => Math.max(dawn, ...nights.filter((at) => at <= nightEnd));

/**
 * Camp is made (#257, §5.5 step 3), written just before its tasks and rations, so a retry never does them
 * twice (#282 review); a closed Extras window takes it back. `party`: the uuid
 * of the Extras party actor keeping the rest for the dawn (an unlinked token's own actor), or null. The
 * rest is on that actor, so the dawn finishes it there, whatever the travel token is by then (#282 review).
 * `until`: when camp breaks, fixed now, so a night picked up again after a failure is never a longer one.
 */
export function makeCampState(state, party, until) {
  return { state: normalizeOverlandState({ ...state, camp: { party, interrupted: null, ate: true, until, lightsOut: false } }), changed: true };
}

/** The camp's carried lights are out: Make camp pressed again goes on to the night (#282 review). */
export function campLightsOut(state) {
  if (!state.camp || state.camp.lightsOut) return { state, changed: false };
  return { state: normalizeOverlandState({ ...state, camp: { ...state.camp, lightsOut: true } }), changed: true };
}

/**
 * A creature in the camp's night interrupts the rest (GMWR p.44): the first
 * one's hour is kept. A camp from before this build has no record yet: it
 * gets one that hasn't eaten, so its dawn still feeds it.
 */
export function interruptRest(state, at) {
  const camp = state.camp ?? { party: null, interrupted: null, ate: false };
  if (camp.interrupted !== null) return { state, changed: false };
  return { state: normalizeOverlandState({ ...state, camp: { ...camp, interrupted: at } }), changed: true };
}

/** What a quiet check that hit drew waits here for the GMs; null clears it (Resume clock, a new day). */
export function setEncounter(state, encounter) {
  const next = normalizeOverlandState({ ...state, encounter });
  return { state: next, changed: JSON.stringify(next.encounter) !== JSON.stringify(state.encounter) };
}

/**
 * The travel token moved: `cost` points spent, and it stands in `hex` now. A paid move ends a Safe rest's shelter:
 * the checks that fell due in town by `now` are passed, not caught up, and the ones still ahead roll as usual.
 */
export function spendMove(state, { cost, hex, now = null }) {
  const from = state.sheltered && cost > 0 && now !== null ? passChecks(state, now).state : state;
  const next = normalizeOverlandState({ ...from, spent: state.spent + cost, hex: hex ?? state.hex, sheltered: state.sheltered && !(cost > 0) });
  return { state: next, changed: cost > 0 || JSON.stringify(next.hex) !== JSON.stringify(state.hex) };
}

/** Sheltered (Safe rest), the unrolled checks due by `at` are passed: dropped, never rolled. */
export function passChecks(state, at) {
  const checks = state.checks.filter((c) => c.rolled || c.at > at);
  return { state: normalizeOverlandState({ ...state, checks }), changed: checks.length !== state.checks.length };
}

// ── Decisions ──────────────────────────────────────────────────────────────

/**
 * Which token travels (decided, Q5; #257): the party token when exactly one
 * is on the scene; otherwise the one non-player token the GM has selected. A
 * player's own token never travels ("player"), nor a Boat's ("ship": the party boards it); with no party
 * token and nothing selected, "none": the party is put on the map.
 * @param {{partyTokens:string[], controlled:string[], players?:string[], ships?:string[]}} tokens  token uuids
 * @returns {{uuid:string|null, reason:"party"|"selected"|"player"|"ship"|"none"|"pick"}}
 */
export function pickTravelToken({ partyTokens = [], controlled = [], players = [], ships = [] } = {}) {
  if (partyTokens.length === 1) return { uuid: partyTokens[0], reason: "party" };
  // A player's own token never travels on a hex map (#257): the party does.
  const others = controlled.filter((uuid) => !players.includes(uuid));
  // A ship travels only with a party aboard (#602): the party token carries it, never the ship's own token.
  if (others.length === 1 && ships.includes(others[0])) return { uuid: null, reason: "ship" };
  if (others.length === 1) return { uuid: others[0], reason: "selected" };
  if (controlled.length && !others.length) return { uuid: null, reason: "player" };
  // Nothing to go on: no party token and nothing selected. The party comes onto the map.
  if (!partyTokens.length && !controlled.length) return { uuid: null, reason: "none" };
  return { uuid: null, reason: "pick" };
}

/**
 * May this forage be made (§5.4)? Ownership is checked before this, from the
 * query's authenticated user (gm-relay.mjs authorizeActorFor); this is the
 * travel side of it. Once a day, during a travel day, never on a pushed day,
 * and not at all when the day is both stormy and harsh.
 * @param {{travelling:boolean, member:boolean, foraged:boolean, dayOpen?:boolean,
 *   pushed?:boolean, stormy?:boolean, harsh?:boolean}} s
 * @returns {null|"notTravelling"|"notMember"|"noDay"|"pushed"|"impossible"|"alreadyForaged"} null: allowed
 */
export function forageRefusal({ travelling, member, foraged, dayOpen = true, pushed = false, stormy = false, harsh = false }) {
  if (!travelling) return "notTravelling";
  if (!member) return "notMember";
  if (!dayOpen) return "noDay";
  if (pushed) return "pushed";
  if (stormy && harsh) return "impossible";
  if (foraged) return "alreadyForaged";
  return null;
}

/** Forage's INT check: DC 12, the book's default for camping tasks (§5.7), or 18 in a harsh climate. */
export const forageDC = (harsh) => (harsh ? 18 : 12);

// ── Weather and climate (#230, design §5.1) ────────────────────────────────

/** Does this weather still hold at `now`? Each roll holds until a dawn. */
export const weatherHolds = (weather, now) => !!weather && weather.until > now;

/**
 * Does the roll about to be made have advantage? Only under the Western
 * Reaches rule: a 6 gives the NEXT roll 2d6 keep highest. A reroll (Predict)
 * replaces today's roll rather than following it, so it has the advantage the
 * replaced roll had.
 */
export function weatherAdvantage(weather, { rule, reroll = false, now = 0 }) {
  if (rule !== "western" || weather?.rule !== "western") return false;
  return reroll && weatherHolds(weather, now) ? weather.advantage : weather.advantageNext;
}

/** The dice for a weather roll. */
export const weatherFormula = (advantage) => (advantage ? "2d6kh" : "1d6");

/**
 * Today's weather from the kept d6.
 * - Western Reaches: 1 is stormy, 6 is excellent and the next roll has
 *   advantage, 2 to 5 is fair; it holds until the next dawn.
 * - Core: 1 is a storm lasting `stormDays` (the 1d4) dawns, with no roll while
 *   it lasts; anything else is fair until the next dawn.
 * @param {{rule:string, roll:number, advantage?:boolean, stormDays?:number|null,
 *   dawnAfter:(n:number) => number}} r  `dawnAfter(n)`: the worldTime of the nth dawn from now
 */
export function weatherFromRoll({ rule, roll, advantage = false, stormDays = null, dawnAfter }) {
  const storm = roll === 1;
  if (rule === "core") {
    const days = storm ? Math.max(1, Math.trunc(stormDays) || 1) : null;
    return { kind: storm ? "stormy" : "fair", roll, rule, until: dawnAfter(days ?? 1), advantageNext: false, advantage: false, days };
  }
  return {
    kind: storm ? "stormy" : roll === 6 ? "excellent" : "fair",
    roll, rule: "western", until: dawnAfter(1), advantageNext: roll === 6, advantage, days: null,
  };
}

/**
 * Is today harsh: the climate is harsh always (†), or harsh in storms (*) and
 * it is stormy. null when the region's climate isn't known (#195 not filled
 * in, or no hex yet).
 * @param {{harsh:""|"storm"|"always"}|null} climate  rules.climate()
 */
export function harshToday(climate, stormy) {
  if (!climate) return null;
  return climate.harsh === "always" || (climate.harsh === "storm" && !!stormy);
}

/**
 * What entering `hex` from `from` costs today (§5.2, §5.7): impassable
 * (Infinity) when stormy in a harsh climate, whatever the terrain; 1 from one
 * path hex to another; else the rules' terrain cost, which storms raise to
 * difficult and `atMost` (a location on lava) caps. 1 for a hex with no terrain (a map with no tags), null when the
 * rules data doesn't know the terrain. A river feature never changes it.
 * @param {(terrain:string, opts:object) => number|null} terrainCost  rules.terrainCost
 */
export function hexCost(terrainCost, hex, { from = null, stormy = false, harsh = false, boat = false, atMost = null } = {}) {
  if (stormy && harsh) return Infinity;
  if (!hex?.terrain) return 1;
  // Sailing (#602): the terrain's With boat cost, and land with none is closed. No road, and no lava location's cap.
  if (boat) return terrainCost(hex.terrain, { sailing: true, weather: stormy ? "stormy" : "", harsh: !!harsh });
  const onPath = (h) => (h?.features ?? []).includes("path");
  if (onPath(hex) && onPath(from)) return 1;
  const cost = terrainCost(hex.terrain, { boat, weather: stormy ? "stormy" : "", harsh: !!harsh });
  // `atMost`: a location on lava is never worse than difficult (pricedGround); a cost the rules don't know stays null.
  return atMost !== null && cost > atMost ? atMost : cost;
}

// ── The day's budget and the clock (#231, design §5.1, §5.2) ───────────────

/**
 * The standing pace (#257, the Speed step): it holds every dawn until changed.
 * Changed before the party has moved or foraged today, it is today's pace at
 * once (the budget follows, at the same rate); after, it starts at the next dawn.
 * @param {object} state
 * @param {"normal"|"push"} pace
 * @returns {{state:object, changed:boolean, today:boolean}}  today: the day's pace changed now
 */
export function setPace(state, pace) {
  const push = pace === "push";
  const today = state.day !== null && state.spent === 0 && !state.foraged.length && push !== state.pushed && state.base > 0;
  const next = normalizeOverlandState({
    ...state, pace: push ? "push" : "normal",
    // Today's checks still to roll read the chance as they roll: `pushed` gives them one more in 6.
    ...(today ? { pushed: push, budget: dayBudget(state.base, push) } : {}),
  });
  return { state: next, changed: JSON.stringify(next) !== JSON.stringify(state), today };
}

/**
 * The travel method, read from the party, never asked (#257, the Method
 * step): sailing whenever the party is aboard a ship (#602: the party's own
 * link, whoever else is on the ship); mounted when every member rides a mount;
 * else walking. Every mount carrying a member eats at camp.
 * @param {{members:string[], mounts?:Array<{name:string, riders:string[]}>, boatUuid?:string|null}} party
 *   members and riders as actor uuids; boatUuid, the ship the party is aboard
 * @returns {{method:string, boatUuid:string|null, mounts:number, ride:Object<string,string>}}  ride: member uuid → mount name
 */
export function partyMethod({ members, mounts = [], boatUuid = null }) {
  const ride = {};
  for (const m of mounts) for (const r of m.riders) if (members.includes(r) && !ride[r]) ride[r] = m.name;
  const carrying = mounts.filter((m) => m.riders.some((r) => members.includes(r))).length;
  if (boatUuid) return { method: "sailing", boatUuid, mounts: carrying, ride };
  const mounted = members.length > 0 && members.every((m) => ride[m]);
  return { method: mounted ? "mounted" : "walking", boatUuid: null, mounts: carrying, ride };
}

/**
 * The party boarded or left a ship (#602): the method changes now, not at the next dawn. With a day open,
 * the hexes spent stay spent and the day's budget and clock rate become the new method's (`base`, pushed
 * if the day is). With no `base` (nothing says how far that method goes) the day keeps its budget.
 * @param {{method:string, boatUuid?:string|null, base:number, hourSeconds?:number}} to
 */
export function switchMethod(state, { method, boatUuid = null, base, hourSeconds = 3600 }) {
  const open = state.day !== null && base > 0;
  const next = normalizeOverlandState({
    ...state, method, boatUuid: method === "sailing" ? boatUuid : null,
    ...(open ? { base, budget: dayBudget(base, state.pushed), pointSeconds: pointSeconds(base, hourSeconds) } : {}),
  });
  return { state: next, changed: JSON.stringify(next) !== JSON.stringify(state) };
}

/**
 * Why a hex closed to the move is closed (#602), for its message. `open(boat)`: can it be entered in calm weather,
 * by ship (true) or on foot (false)? Open as the party travels: today's storm. Open on foot only: land under sail.
 * Open by ship only: water on foot. Neither: ground nobody crosses (lava).
 * @returns {"storm"|"land"|"water"|"ground"}
 */
export function bounceReason(sailing, open) {
  if (open(sailing)) return "storm";
  if (sailing && open(false)) return "land";
  if (!sailing && open(true)) return "water";
  return "ground";
}

/** The day's points: the base, or half as many again rounded down when pushed. */
export const dayBudget = (base, pushed) => (pushed ? Math.floor(base * PUSH) : base);

/** Clock seconds per point: the 8-hour travel day over the method's base, so walking 4 costs 2 hours a point. */
export const pointSeconds = (base, hourSeconds = 3600) => (base > 0 ? Math.round((TRAVEL_DAY_HOURS * hourSeconds) / base) : 0);

/**
 * Price a move, step by step: each step is a hex entered and the hex it was
 * entered from. A displaced step (Foundry's "displace" movement action, how
 * the GM repositions the token) is free. A hex whose cost the rules data
 * doesn't know costs 1, so missing data never stops travel.
 * @param {Array<{hex:object, from:object|null, displace?:boolean}>} steps
 * @param {(hex:object, from:object|null) => number|null} costOf  hexCost with today's weather bound
 * @returns {{cost:number, blocked:object|null}} `blocked`: the first hex that can't be entered today
 */
export function priceMove(steps, costOf) {
  let cost = 0;
  for (const { hex, from, displace } of steps) {
    if (displace) continue;
    const c = costOf(hex, from) ?? 1;
    if (!Number.isFinite(c)) return { cost: Infinity, blocked: hex };
    cost += c;
  }
  return { cost, blocked: null };
}

/** How long a hex takes on screen, real ms: a share of the cost and a share flat, so a difficult hex drags. */
export const WALK_MS_PER_POINT = 1100;
export const WALK_MS_PER_HEX = 400;
/** The clock moves in slices this long while the token walks or a camp runs, so the bar, the sky and the lights keep pace. */
export const WALK_SLICE_MS = 150;

/**
 * A camp's or Resume clock's time-lapse in real ms: a beat and a share of the span, long enough to watch
 * the dusk fall and the dawn lift, so a 12-hour night takes about 8 s and a few minutes just over one
 * (0: no clock to move).
 * @param {number} seconds  the clock the advance covers
 */
export const lapseMs = (seconds) => (seconds > 0 ? Math.min(10000, Math.round(1000 + seconds / 6)) : 0);

/**
 * How long the travel token takes to walk a priced move on screen, in ms (0: nothing to walk).
 * @param {{cost:number, steps?:Array<{displace?:boolean}>}} priced  from priceMove, with its steps
 */
export function walkMs({ cost, steps = [] }) {
  const hexes = steps.filter((s) => !s.displace).length;
  return cost > 0 && Number.isFinite(cost) ? Math.round(WALK_MS_PER_POINT * cost + WALK_MS_PER_HEX * hexes) : 0;
}

/**
 * Cut `seconds` of clock into slices spread over `ms` of real time.
 * @returns {{dt:number, ms:number}[]}  each slice's clock seconds, and the ms since the start it is due at;
 *   one slice due at 0 when there is no walk to keep pace with or too little clock to cut
 */
export function walkSlices(seconds, ms, sliceMs = WALK_SLICE_MS) {
  const n = Math.min(Math.round(ms / sliceMs), Math.floor(seconds));
  if (!(n >= 2)) return [{ dt: seconds, ms: 0 }];
  const out = [];
  let done = 0;
  for (let i = 1; i <= n; i++) {
    const to = Math.round((seconds * i) / n);
    out.push({ dt: to - done, ms: Math.round((ms * (i - 1)) / n) });
    done = to;
  }
  return out;
}

/**
 * May the travel token make this move (the budget is hard, decided Q9)?
 * @returns {null|"noDay"|"pending"|"impassable"|"bounce"} null: go
 */
export function moveVerdict(state, { cost, blocked }) {
  if (cost === 0 && !blocked) return null;   // displaced, or within one hex
  if (state.day === null) return "noDay";
  // An encounter stopped the clock, or hit just as it reached its target: Resume clock first.
  if (state.pending || state.encounter) return "pending";
  if (blocked) return "impassable";
  return cost > state.budget - state.spent ? "bounce" : null;
}

// ── Encounter checks (#232, design §5.1 step 4, §5.3, §5.7) ────────────────

/** The book's encounter checks (GMWR p.40): 1 in 6, twice by day and twice by night. */
export const BOOK_CHECKS = Object.freeze({ chance: 1, day: 2, night: 2 });

/**
 * The encounter settings within their ranges (#257): the chance 1 to 5 in 6,
 * and 0 to 4 checks by day and by night; the book's for one that isn't a number.
 * @param {{chance?:*, day?:*, night?:*}} settings
 */
export function checkSettings({ chance, day, night } = {}) {
  const within = (v, lo, hi, book) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.trunc(v))) : book);
  return { chance: within(chance, 1, 5, BOOK_CHECKS.chance), day: within(day, 0, 4, BOOK_CHECKS.day), night: within(night, 0, 4, BOOK_CHECKS.night) };
}

/** The chance a check rolls at: the setting, one more on a pushed day (§5.7), never past 6 in 6. */
export const encounterChance = (chance, pushed) => Math.min(6, chance + (pushed ? 1 : 0));

/** A check's half by its hour, as dayChecks places them: by day from 06:00 to 17:59, else at night. */
export const checkHalf = (hour) => (hour >= 6 && hour < 18 ? "day" : "night");

/**
 * The day's checks from its d12s, `day` of them by day at 06:00 + (d12 − 1) h
 * (06:00 to 17:00) and then `night` at night at 18:00 + (d12 − 1) h (18:00 to
 * 05:00 the next morning), in time order. The chance isn't set here: each
 * rolls at the chance of its moment (encounterChance), recorded by markCheck.
 * @param {{midnight:number, d12s:number[], day?:number, night?:number, hourSeconds?:number}} dawn
 *   `midnight`: the worldTime of the day's 00:00; `day`, `night`: the counts, the book's 2 and 2
 */
export function dayChecks({ midnight, d12s, day = BOOK_CHECKS.day, night = BOOK_CHECKS.night, hourSeconds = 3600 }) {
  const rolls = (from, n) => spreadHours(d12s.slice(from, from + n));
  return [["day", 6, rolls(0, day)], ["night", 18, rolls(day, night)]]
    .flatMap(([half, start, hours]) => hours.map((d) => ({ half, at: midnight + (start + d - 1) * hourSeconds, chance: null, rolled: false, hit: null })))
    .sort((a, b) => a.at - b.at);
}

/** The fewest hours between two checks of one half: a night's second check comes after the party has slept again. */
export const MIN_CHECK_GAP = 2;

/**
 * A half's d12 hours in time order, none within MIN_CHECK_GAP of the one before: a check that
 * lands too soon is pushed later, and the run is pulled back to fit the half's 12 hours.
 */
function spreadHours(d12s) {
  const hours = [...d12s].sort((a, b) => a - b);
  for (let i = 1; i < hours.length; i++) hours[i] = Math.max(hours[i], hours[i - 1] + MIN_CHECK_GAP);
  for (let i = hours.length - 1; i >= 0; i--) hours[i] = Math.min(hours[i], 12 - (hours.length - 1 - i) * MIN_CHECK_GAP);
  return hours;
}

/**
 * The checks an advance to `target` passes, as indexes in time order: every
 * one not yet rolled whose hour is at or before `target`. A check whose hour
 * went by before the day was started falls due at once (§5.1).
 */
export const dueChecks = (checks, target) => checks
  .map((c, i) => ({ c, i }))
  .filter(({ c }) => !c.rolled && c.at <= target)
  .sort((a, b) => a.c.at - b.c.at)
  .map(({ i }) => i);

// ── Camp: rations (#233, design §5.5, §5.7) ────────────────────────────────

/**
 * Who eats tonight, without Shadowdark Extras (§5.5 step 3). Each member eats
 * `each` rations from their own stock (2 in a harsh climate, 1 otherwise); one
 * who can't cover all of them eats none and goes without (in a harsh climate
 * a single ration counts as none, §5.7). Then each mount eats `each` from
 * whatever the members have left.
 * @param {{members:Array<{id:string, have:number}>, mounts?:number, each:number}} night
 * @returns {{eat:Object<string,number>, fed:Object<string,boolean>, mountsFed:number}}
 *   `eat`: rations taken from each member's stock, for them and for the mounts
 */
export function planRations({ members, mounts = 0, each }) {
  const left = Object.fromEntries(members.map((m) => [m.id, Math.max(0, Math.trunc(m.have) || 0)]));
  const eat = Object.fromEntries(members.map((m) => [m.id, 0]));
  const fed = {};
  for (const { id } of members) {
    fed[id] = left[id] >= each;
    if (fed[id]) { left[id] -= each; eat[id] += each; }
  }
  let mountsFed = 0;
  for (let n = 0; n < mounts; n++) {
    if (Object.values(left).reduce((a, b) => a + b, 0) < each) break;
    let need = each;
    for (const { id } of members) {
      const take = Math.min(need, left[id]);
      left[id] -= take; eat[id] += take; need -= take;
      if (!need) break;
    }
    mountsFed++;
  }
  return { eat, fed, mountsFed };
}

// ── Routes on the hex map (#257, the demo's click-to-travel) ───────────────

/**
 * The cheapest route between two hexes: A* over the grid's neighbours, each
 * step priced as a move of the travel token is (the day's hexCost), a hex
 * that can't be entered (Infinity) never used. `distance` is the hex count
 * between two cells, the heuristic (every step costs at least 1). Cells are
 * whatever the caller's grid uses; `key` names one. Each cell is expanded
 * once, so the search ends with the map (even on a mistyped negative cost);
 * no cap, which cut off long routes over dear terrain (#281 review).
 * @param {{start:object, goal:object, neighbours:(cell:object) => object[],
 *   cost:(from:object, to:object) => number, distance:(a:object, b:object) => number,
 *   key?:(cell:object) => string}} q
 * @returns {{path:object[], cost:number}|null}  the path from start to goal, both included; null when there is none
 */
export function cheapestRoute({ start, goal, neighbours, cost, distance, key = (c) => `${c.i},${c.j}` }) {
  const goalKey = key(goal), startKey = key(start);
  if (goalKey === startKey) return { path: [start], cost: 0 };
  const best = new Map([[startKey, 0]]), prev = new Map(), cells = new Map([[startKey, start]]);
  const open = [[distance(start, goal), startKey]];
  const done = new Set();
  while (open.length) {
    // ponytail: a linear pick of the lowest estimate; A* keeps the open list short. A heap if it isn't.
    let low = 0;
    for (let i = 1; i < open.length; i++) if (open[i][0] < open[low][0]) low = i;
    const [, k] = open.splice(low, 1)[0];
    if (k === goalKey) break;
    if (done.has(k)) continue;
    done.add(k);
    const here = cells.get(k), spent = best.get(k);
    for (const next of neighbours(here)) {
      const nk = key(next);
      // An expanded cell is settled: reopening it could loop the way back.
      if (done.has(nk)) continue;
      const c = cost(here, next);
      if (!Number.isFinite(c)) continue;
      const total = spent + c;
      if (total >= (best.get(nk) ?? Infinity)) continue;
      best.set(nk, total);
      prev.set(nk, k);
      cells.set(nk, next);
      open.push([total + distance(next, goal), nk]);
    }
  }
  if (!best.has(goalKey)) return null;
  const path = [];
  for (let k = goalKey; k !== undefined; k = prev.get(k)) path.unshift(cells.get(k));
  return { path, cost: best.get(goalKey) };
}
