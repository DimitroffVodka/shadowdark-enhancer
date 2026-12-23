/* global CONST, game */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

// #603 Phase 3: ships as tokens. The geometry, then the hooks driven as Foundry calls them.

const MOD = "shadowdark-enhancer";
const BOAT = `${MOD}.boat`;
const hooks = {};
const warned = [], told = [], chat = [];
const merge = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = v && typeof v === "object" && a[k] ? merge(a[k], v) : v; return a; };
let ids = 0;
globalThis.Hooks = { on: (n, f) => { (hooks[n] ??= []).push(f); }, once: (n, f) => { (hooks[`once:${n}`] ??= []).push(f); }, callAll() {} };
class Sheet {}
globalThis.foundry = {
  utils: { escapeHTML: String, randomID: () => String(++ids).padStart(8, "0"), mergeObject: merge },
  canvas: { placeables: { tokens: { TokenRuler: class {} } } },
  applications: { api: { HandlebarsApplicationMixin: (Base) => Base, ApplicationV2: Sheet, DialogV2: Sheet }, sheets: { ActorSheetV2: Sheet }, ux: {} },
};
globalThis.CONST = { DEFAULT_TOKEN: "icons/svg/mystery-man.svg" };
globalThis.CONFIG = { Token: { movement: { defaultAction: "walk" } } };
globalThis.ChatMessage = { create: async (d) => { chat.push(d.content); }, getSpeaker: () => ({}) };
globalThis.ui = { notifications: { warn: (t) => warned.push(t), info: (t) => told.push(t) } };
const GM = { id: "gm", isGM: true }, PLAYER = { id: "ann", isGM: false };
globalThis.game = { user: GM, users: { activeGM: GM }, scenes: [], actors: [], combat: null, i18n: { format: (k, d) => `${k}|${d?.feet ?? ""}`, localize: (k) => k } };

const core = await import("../scripts/actors/ship-tokens-core.mjs");
const { registerShipTokens } = await import("../scripts/actors/ship-tokens.mjs");
const { MovementTracker } = await import("../scripts/crawl-strip/movement-tracker.mjs");
const { BoatSheet } = await import("../scripts/actors/boat-sheet.mjs");
registerShipTokens();
const settle = () => new Promise((r) => setTimeout(r, 5));

const G = 100;
const ART = core.shipLook("Galleon").src;
const SHIP = { x: 1000, y: 1000, width: 22, height: 7, rotation: 0, elevation: 0 };
const man = (c, r, more = {}) => ({ x: 1000 + c * G, y: 1000 + r * G, width: 1, height: 1, rotation: 0, elevation: 0, ...more });

test("every boat type of the book has a picture that ships, and its deck lies inside its hull", () => {
  for (const type of ["Canoe", "Galleon", "Junk", "Longboat", "Raft", "Rowboat", "Sailboat", "Sloop"]) {
    const look = core.shipLook(type);
    assert.ok(existsSync(new URL(`../${look.src.slice(`modules/${MOD}/`.length)}`, import.meta.url)), type);
    const ship = { x: 0, y: 0, width: look.width, height: look.height, rotation: 0, elevation: 0 };
    const [c0, r0, c1, r1] = look.deck;
    for (let c = c0; c < c1; c++) for (let r = r0; r < r1; r++) assert.ok(core.isAboard(ship, look.src, { x: c * G, y: r * G, width: 1, height: 1 }, G), `${type} ${c},${r}`);
  }
  assert.equal(core.shipLook("Airship"), null);
});

test("aboard: on the hull at its elevation, not in the water off the bow, and still so once the ship has turned", () => {
  const on = (t, ship = SHIP) => core.isAboard(ship, ART, t, G);
  assert.ok(on(man(10, 3)));
  assert.ok(on(man(19, 3)), "in the bow");
  assert.ok(!on(man(20, 0)), "in the water beside the bow, inside the token's box");
  assert.ok(!on(man(10, 7)), "alongside");
  assert.ok(!on(man(10, 3, { elevation: 20 })), "flying over it");
  const turned = { ...SHIP, rotation: 90 };   // bow down: the hull reaches far below the box now, and no longer to its right
  assert.ok(!on(man(19, 3), turned));
  assert.ok(on(man(10, 11), turned));
  assert.ok(core.isAboard(SHIP, "my-own-ship.png", man(20, 0), G), "a GM's own picture counts as its whole box");
});

test("carried: the place on the deck is kept through a sail and a full circle of turns", () => {
  assert.deepEqual(core.carried(SHIP, { ...SHIP, x: 1600, y: 700, elevation: 10 }, man(10, 3), G), { x: 2600, y: 1000, elevation: 10 });
  let at = man(17, 4), ship = SHIP;
  for (let i = 0; i < 4; i++) {
    const next = { ...ship, rotation: (ship.rotation + 90) % 360 };
    at = { ...at, ...core.carried(ship, next, at, G) };
    assert.ok(core.isAboard(next, ART, at, G), `aboard at ${next.rotation} degrees`);
    ship = next;
  }
  assert.ok(Math.abs(at.x - man(17, 4).x) <= 2 && Math.abs(at.y - man(17, 4).y) <= 2, "back where they stood");
  const bow = core.carried(SHIP, { ...SHIP, rotation: 90 }, man(20, 3), G);
  assert.ok(bow.y > 2000 && Math.abs(bow.x - 2050) < 1, "clockwise: whoever stood in the bow is now below");
});

test("dressing: the picture and size for the type, about the same middle; a GM's own picture and a hex map's one hex are left", () => {
  const on = { grid: G, battle: true, placeholder: (s) => !s || s.startsWith("icons/svg/") };
  const plain = { x: 1000, y: 1000, width: 1, height: 1, src: "icons/svg/mystery-man.svg" };
  assert.deepEqual(core.dressShip(plain, "Galleon", on), { "texture.src": ART, width: 22, height: 7, x: 0, y: 700 });
  assert.deepEqual(core.dressShip(plain, "Galleon", { ...on, battle: false }), { "texture.src": ART });
  assert.equal(core.dressShip({ ...plain, src: "my-own-ship.png" }, "Galleon", on), null);
  assert.equal(core.dressShip(plain, "Airship", on), null);
  assert.equal(core.dressShip({ ...plain, width: 22, height: 7, src: ART }, "Galleon", on), null, "already right");
  assert.equal(core.dressShip({ ...plain, width: 22, height: 7, src: ART }, "Rowboat", on).width, 10, "another type, another ship");
  assert.equal(core.dressShip({ ...plain, width: 12, height: 4, src: ART }, "Galleon", on), null, "a size the GM set stays");
});

test("a battle map is a few feet to a square; a hex map is not", () => {
  assert.ok(core.isBattleScale({ distance: 5, units: "ft" }));
  assert.ok(!core.isBattleScale({ distance: 6, units: "mi" }));
  assert.ok(!core.isBattleScale({ distance: 5, units: "ft", isHexagonal: true }));
});

test("the move on the map: near in as many drags as you like; a player is refused, the GM places the ship instead", () => {
  const base = { why: null, feet: 20, used: 0, limit: 30, isGM: false };
  assert.deepEqual(core.mapMove(base), { ok: true, moved: 20 });
  assert.deepEqual(core.mapMove({ ...base, feet: 10, used: 20 }), { ok: true, moved: 30 });
  assert.deepEqual(core.mapMove({ ...base, used: 20 }), { ok: false, why: "SDE.ship.refuse.tooFar" });
  assert.deepEqual(core.mapMove({ ...base, used: 20, isGM: true }), { ok: true, placed: true });
  assert.deepEqual(core.mapMove({ ...base, why: "x" }), { ok: false, why: "x" });
  assert.deepEqual(core.mapMove({ ...base, feet: 0 }), { ok: true }, "turning costs nothing");
});

// ─── The hooks ──────────────────────────────────────────────────────────────

/** A scene with a galleon and the tokens given, answering moveTokens as core does. */
function sea(crew, { boatType = "Galleon" } = {}) {
  const boat = {
    type: BOAT, id: "gull", uuid: "Actor.gull", name: "Gull", flags: {},
    system: { boatType, hp: { value: 20, max: 20 }, sinking: { active: false }, occupants: ["Actor.cap"], roles: [{ uuid: "Actor.cap", role: "captain" }], properties: {} },
    getFlag(_m, k) { return this.flags[k]; }, async setFlag(_m, k, v) { this.flags[k] = v; }, async unsetFlag(_m, k) { delete this.flags[k]; },
  };
  const scene = { id: "s", grid: { size: G, distance: 5, units: "ft", diagonals: 0 }, tokens: [], carries: [], hold: null };
  const token = (id, source, actor) => {
    const doc = { id, uuid: `Scene.s.Token.${id}`, name: actor?.name ?? id, parent: scene, actor, movement: null, _source: { texture: { src: null }, ...source }, canUserModify: () => true };
    scene.tokens.push(doc);
    return doc;
  };
  const ship = token("ship", { ...SHIP, texture: { src: ART } }, boat);
  for (const [id, source] of Object.entries(crew)) token(id, source, { type: "Player" });
  for (const t of scene.tokens) for (const f of hooks.deleteToken) f(t);   // another scene's tokens had these ids before
  scene.updateEmbeddedDocuments = async (_type, updates, options) => {
    assert.equal(options.isUndo, true, "Ctrl+Z is for the ship's move");
    if (scene.refuse) { scene.refuse = false; throw new Error("refused"); }
    for (const { _id, ...u } of updates) for (const [path, v] of Object.entries(u)) {
      const flags = (((scene.tokens.find((t) => t.id === _id).flags ??= {})[MOD]) ??= {}), key = path.split(".").at(-1);
      flags[key] = v && typeof v === "object" ? { ...flags[key], ...v } : v;
    }
  };
  scene.tokens.get = (id) => scene.tokens.find((t) => t.id === id);
  scene.moveTokens = async (moves, options) => {
    scene.carries.push({ moves, options });
    await scene.hold;
    for (const [id, m] of Object.entries(moves)) Object.assign(scene.tokens.find((t) => t.id === id)._source, { x: m.destination.x, y: m.destination.y });
  };
  /** One update of the ship, as core runs it on the client that made it. */
  scene.move = (changes, { by = game.user, undo = false, options = {}, ship: moved = ship } = {}) => {
    const ship = moved;
    Object.assign(options, { isUndo: undo });
    if (hooks.preUpdateToken.some((f) => f(ship, changes, options, by.id) === false)) return false;
    Object.assign(ship._source, changes);
    for (const f of hooks.updateToken) f(ship, changes, options, by.id);
    return true;
  };
  /** Someone walks on their own feet. */
  scene.walk = (id, to, options = {}) => {
    const doc = scene.tokens.get(id), { x, y, elevation } = doc._source;
    doc.movement = { origin: { x, y, elevation } };
    Object.assign(doc._source, to);
    for (const f of hooks.updateToken) f(doc, to, options, game.user.id);
  };
  /** Another galleon, under the first. */
  scene.second = (source) => {
    const doc = token("foe", { ...SHIP, sort: -1, texture: { src: ART }, ...source }, { ...boat, uuid: "Actor.foe", flags: {} });
    for (const f of hooks.deleteToken) f(doc);
    return doc;
  };
  return { scene, boat, ship, at: (id) => { const { x, y } = scene.tokens.find((t) => t.id === id)._source; return [x, y]; } };
}

test("the ship is moved: those aboard go with it in one carry that costs them nothing, the swimmer stays", async () => {
  game.combat = null;
  const { scene, at } = sea({ ann: man(10, 3), bob: man(6, 2), swimmer: man(20, 0) });
  assert.ok(scene.move({ x: 1500, y: 1200 }));
  await settle();
  assert.deepEqual([at("ann"), at("bob"), at("swimmer")], [[2500, 1500], [2100, 1400], [3000, 1000]]);
  assert.equal(scene.carries.length, 1);
  assert.match(scene.carries[0].moves.ann.id, /^sdeCarry/);
  assert.equal(scene.carries[0].options.isUndo, true, "out of the undo history");
});

test("two moves before the first carry has landed still leave everyone in their place", async () => {
  const { scene, at } = sea({ ann: man(10, 3) });
  let land; scene.hold = new Promise((r) => { land = r; });
  scene.move({ x: 4000 });       // further than the ship is long: read from the old spot, ann would be left behind
  scene.move({ x: 7000 });
  land(); await settle();
  assert.deepEqual(at("ann"), [8000, 1300]);
});

test("those dragged together with the ship are not moved twice", async () => {
  const { scene, at } = sea({ ann: man(10, 3), bob: man(6, 2) });
  scene.move({ x: 1500 }, { options: { _movement: { ship: {}, ann: {} } } });
  await settle();
  assert.deepEqual([at("ann"), at("bob")], [[2000, 1300], [2100, 1200]]);
});

test("a player moves the ship: the active GM's client carries, the player's own does not", async () => {
  const { scene } = sea({ ann: man(10, 3) });
  game.user = PLAYER;
  scene.move({ x: 1500 });
  await settle();
  assert.equal(scene.carries.length, 0);
  game.user = GM;
  scene.move({ x: 1000 }, { by: PLAYER });
  await settle();
  assert.equal(scene.carries.length, 1);
});

test("in a fight: the captain's turn, 30 ft a round, the weapons locked; undo gives the feet back; the GM only places", async () => {
  const { scene, boat } = sea({});
  const cap = { actor: { uuid: "Actor.cap" }, actorId: "cap" };
  game.combat = { id: "c", started: true, round: 1, scene, combatant: cap };
  game.user = PLAYER;
  chat.length = warned.length = told.length = 0;
  assert.ok(scene.move({ x: 1400 }));
  await settle();
  assert.deepEqual(boat.flags.shipMoved, { combatId: "c", round: 1, feet: 20 });
  assert.equal(chat.length, 1);
  assert.equal(scene.move({ x: 1700 }), false, "35 ft in all");
  assert.deepEqual(warned, ["SDE.ship.refuse.tooFar|10"]);
  assert.ok(scene.move({ x: 1600 }));
  await settle();
  assert.equal(boat.flags.shipMoved.feet, 30);
  assert.equal(chat.length, 1, "one line a round");
  assert.ok(scene.move({ x: 1400 }, { undo: true }));
  assert.ok(scene.move({ x: 1000 }, { undo: true }));
  await settle();
  assert.equal(boat.flags.shipMoved, undefined);
  game.combat.combatant = { actor: { uuid: "Actor.other" }, actorId: "other" };
  assert.equal(scene.move({ x: 1100 }), false);
  assert.equal(scene.move({ rotation: 45 }), false, "nor turned out of turn");
  game.user = GM;
  assert.ok(scene.move({ x: 3000 }));
  await settle();
  assert.equal(told.length, 1);
  assert.equal(boat.flags.shipMoved, undefined, "placed, not moved");
  boat.flags.shipMoved = { combatId: "c", round: 1, feet: 20 };
  assert.ok(scene.move({ x: 1000 }, { undo: true }));
  await settle();
  assert.equal(boat.flags.shipMoved.feet, 20, "undoing the GM's placing leaves the ship's own move spent");
  game.combat = null;
});

test("in a fight the shortest drag is a move, and undoing the GM's placing never gives the ship its own move back", async () => {
  const { scene, boat } = sea({});
  game.combat = { id: "c", started: true, round: 1, scene, combatant: { actor: { uuid: "Actor.cap" }, actorId: "cap" } };
  scene.move({ x: 1020 });
  await settle();
  assert.equal(boat.flags.shipMoved.feet, 5);
  scene.move({ x: 1300 });   // 15 ft: 20 in all
  await settle();
  assert.equal(boat.flags.shipMoved.feet, 20);
  scene.move({ x: 1700 });   // 20 more is too far: the GM places it
  scene.move({ x: 1300 }, { undo: true });
  await settle();
  assert.equal(boat.flags.shipMoved.feet, 20, "the placing is undone, not the move");
  scene.move({ x: 1020 }, { undo: true });
  await settle();
  assert.equal(boat.flags.shipMoved.feet, 5, "and now the move is");
  scene.move({ x: 1620 });   // placed again, and left there
  await settle();
  assert.equal(boat.flags.shipMoved.feet, 5);
  for (const [round, x] of [[2, 1020], [3, 1620]]) {   // sails back, then the same way as its own move
    game.combat.round = round;
    scene.move({ x });
    await settle();
    assert.equal(boat.flags.shipMoved.feet, 30);
  }
  scene.move({ x: 1020 }, { undo: true });
  await settle();
  assert.equal(boat.flags.shipMoved, undefined, "its own move is undone, whatever was placed in an earlier round");
  game.combat = null;
});

test("where a passenger's turn started goes along when it was on this ship, move after move; a start in the water stays", async () => {
  const { scene } = sea({ ann: man(10, 3), bob: man(6, 2) });
  const [, ann, bob] = scene.tokens;
  ann.flags = { [MOD]: { turnStart: { x: 1900, y: 1300, elevation: 0, level: "l" } } };
  bob.flags = { [MOD]: { turnStart: { x: 3000, y: 1000, elevation: 0 } } };
  scene.move({ x: 1500 });
  scene.move({ x: 1500, y: 1600 });
  await settle();
  assert.deepEqual(ann.flags[MOD].turnStart, { x: 2400, y: 1900, elevation: 0, level: "l" });
  assert.deepEqual(bob.flags[MOD].turnStart, { x: 3000, y: 1000, elevation: 0 });
});

test("a ship whose rotation is locked is drawn unturned: those on the hull you see are aboard", async () => {
  const { scene, at } = sea({ ann: man(17, 3), swimmer: man(10, 11) });
  Object.assign(scene.tokens[0]._source, { rotation: 90, lockRotation: true });
  scene.move({ x: 1500 });
  await settle();
  assert.deepEqual([at("ann"), at("swimmer")], [[3200, 1300], [2000, 2100]]);
  scene.move({ rotation: 0 });
  await settle();
  assert.deepEqual(at("ann"), [3200, 1300], "the picture didn't turn");
});

test("a big ship is boarded from beside its hull, turned or not; on a hex map from the next hex", () => {
  const grid = { size: G, getOffset: ({ x, y, elevation }) => ({ i: Math.floor(y / G), j: Math.floor(x / G), k: elevation / 5 }) };
  const doc = { ...SHIP, getCenterPoint: () => ({ x: 2100, y: 1350, elevation: 0 }) };
  const has = (cells, i, j) => cells.some((c) => c.i === i && c.j === j);
  const flat = core.shipCells(doc, grid);
  assert.equal(flat.length, 154);
  assert.ok(flat.every((c) => c.k === 0), "on the level the party is compared at");
  assert.ok(has(flat, 14, 10) && has(flat, 10, 31) && !has(flat, 17, 20));
  const turned = core.shipCells({ ...doc, rotation: 90 }, grid);
  assert.ok(turned.some((c) => c.i >= 23) && !turned.some((c) => c.j < 16));
  assert.equal(core.shipCells({ ...doc, rotation: 90, lockRotation: true }, grid).some((c) => c.i > 16), false);
  assert.deepEqual(core.shipCells(doc, { ...grid, isHexagonal: true }), [{ i: 13, j: 21, k: 0 }]);
});

test("Place Tokens sets the crew down on the deck, turned or not, for every type", () => {
  for (const type of ["Canoe", "Raft", "Sloop", "Longboat", "Galleon"]) for (const rotation of [0, 90, 45]) {
    const { width, height, src } = core.shipLook(type), doc = { ...SHIP, width, height, rotation };
    for (let n = 0; n < 12; n++) assert.ok(core.isAboard(doc, src, { ...core.deckSpot(doc, type, n, G), width: 1, height: 1 }, G), `${type} ${rotation} ${n}`);
  }
  assert.equal(core.deckSpot({ ...SHIP, width: 1, height: 1 }, "Galleon", 0, G), null);
});

test("a ship keeps its heading as it sails: core's turn-to-face is off for it, on any map, and left on for creatures and a GM's own picture on a hex map", () => {
  const { scene, ship } = sea({ ann: man(10, 3) });
  const turns = (doc) => { const movement = { autoRotate: true }; for (const f of hooks.preMoveToken) f(doc, movement); return movement.autoRotate; };
  assert.equal(turns(ship), false);
  assert.equal(turns(scene.tokens[1]), true);
  scene.grid = { size: G, distance: 6, units: "mi", isHexagonal: true };
  assert.equal(turns(ship), false);
  ship._source.texture.src = "my-own-ship.png";
  assert.equal(turns(ship), true);
});

/** A drawn token: animate() is kept, and frame() plays one tick of it. */
function drawn(doc) {
  const o = doc.object = {
    animationName: "a", movementAnimationName: "m", animationContexts: new Map(), rides: [], stopped: 0,
    animate(to, options) { return new Promise((done) => { this.rides.push({ to, options, done }); }); },
    stopAnimation() { this.stopped++; },
    frame() { const at = {}; this.rides.at(-1).options.ontick(0, null, at); return [at.x, at.y]; },
  };
  return o;
}

test("while the ship glides those aboard are drawn in their place on the deck, on its clock, and the carry landing doesn't hurry them", async () => {
  const { scene, ship, at } = sea({ ann: man(10, 3) });
  const ann = scene.tokens[1], o = drawn(ann), hull = drawn(ship);
  const leg = { duration: 600, time: 100, chain: [{ options: { duration: 400 } }] };
  hull.animationContexts.set("m", leg);
  Object.assign(ship, SHIP);
  scene.move({ x: 2000, rotation: 90 });
  assert.equal(o.rides[0].options.duration, 900, "both legs, less what has gone by");
  ship.x = 1500;
  assert.deepEqual(o.frame(), [2500, 1300]);
  Object.assign(ship, { x: 2000, rotation: 90 });
  assert.deepEqual(o.frame().map(Math.round), [3050, 1250]);
  await settle();
  assert.deepEqual(at("ann"), [3050, 1250], "saved where she was drawn");
  assert.equal(scene.carries[0].options.animate, false);
  for (const f of hooks.updateToken) f(ann, { x: 3050 }, scene.carries[0].options, "gm");
  assert.equal(o.rides.length, 2, "core put her there at once; she is drawn on the deck again");
  hull.animationContexts.set("m", { duration: 400, time: 0, chain: [] });
  o.frame(); o.frame();
  await settle();
  assert.equal(o.rides.length, 3, "the next leg: behind the ship again, once");
  for (const f of hooks.updateToken) f(ann, { x: 100 }, {}, "gm");
  for (const f of hooks.updateToken) f(ann, { name: "Ann" }, {}, "gm");
  assert.equal(o.rides.length, 3, "dragged off the deck meanwhile: no longer aboard");
  assert.equal(o.stopped, 0);
});

test("a carry that is refused leaves them drawn where they really are", async () => {
  const { scene, ship, at } = sea({ ann: man(10, 3) });
  const o = drawn(scene.tokens[1]);
  drawn(ship);
  scene.moveTokens = async () => {};
  scene.move({ x: 2000 });
  await settle();
  assert.deepEqual([at("ann"), o.stopped], [[2000, 1300], 1]);
});

test("picking a type gives the actor its picture, unless the GM chose one", () => {
  const pick = (actor) => { const changes = { system: { boatType: "Longboat" } }; for (const f of hooks.preUpdateActor) f({ type: BOAT, ...actor }, changes); return changes; };
  const src = core.shipLook("Longboat").src;
  const plain = pick({ img: CONST.DEFAULT_TOKEN, prototypeToken: { texture: { src: ART } } });
  assert.equal(plain.img, src);
  assert.equal(plain.prototypeToken.texture.src, src);
  assert.deepEqual(pick({ img: "a.png", prototypeToken: { texture: { src: "b.png" } } }), { system: { boatType: "Longboat" } });
});

// ─── Two ships over each other ──────────────────────────────────────────────

/** A client that has just loaded: nothing remembered but what is saved. */
const reload = (scene) => { for (const t of scene.tokens) for (const f of hooks.deleteToken) f(t); };

test("a ship sailed over another's crew leaves them on their own ship, and each takes only its own along", async () => {
  game.combat = null;
  for (const fresh of [false, true]) for (const first of ["ship", "foe"]) {
    const { scene, ship, at } = sea({ ann: man(10, 3), orc: man(10, 13) });
    const foe = scene.second({ y: 2000 });
    scene.move({ y: 1800 }, { ship });          // ann's ship, down over the orc's
    await settle();
    assert.deepEqual([at("ann"), at("orc")], [[2000, 2100], [2000, 2300]], "the orc stays put");
    if (fresh) reload(scene);
    if (first === "ship") scene.move({ y: 1000 }, { ship }); else scene.move({ y: 2800 }, { ship: foe });
    await settle();
    assert.deepEqual([at("ann"), at("orc")], first === "ship" ? [[2000, 1300], [2000, 2300]] : [[2000, 2100], [2000, 3100]], `${first} leaves, reloaded: ${fresh}`);
  }
});

test("quick moves over and off again, before anything is saved, take nobody else along", async () => {
  const { scene, ship, at } = sea({ ann: man(10, 3), orc: man(10, 13) });
  scene.second({ y: 2000 });
  let land; scene.hold = new Promise((r) => { land = r; });
  scene.move({ y: 1800 }, { ship });
  scene.move({ y: 1000 }, { ship });
  land(); await settle();
  assert.deepEqual([at("ann"), at("orc")], [[2000, 1300], [2000, 2300]]);
});

test("boarding: whoever steps across to where only the other ship is goes with that one from then on", async () => {
  const { scene, ship, at } = sea({ ann: man(10, 3) });
  const foe = scene.second({ y: 1400 });         // rows 4 to 7 are on both
  scene.walk("ann", { y: 1500 });
  await settle();
  scene.move({ x: 1100 }, { ship: foe });
  await settle();
  assert.deepEqual(at("ann"), [2000, 1500], "in the overlap she is still on her own ship");
  scene.walk("ann", { y: 1800 });
  scene.walk("ann", { y: 1500 });
  await settle();
  reload(scene);
  scene.move({ x: 1500 }, { ship });
  await settle();
  assert.deepEqual(at("ann"), [2000, 1500], "she has come from the other ship");
  scene.move({ x: 1200 }, { ship: foe });
  await settle();
  assert.deepEqual(at("ann"), [2100, 1500]);
});

test("nobody saved as anyone's: the top ship has them, unless their token was placed for the other", async () => {
  const { scene, ship, at } = sea({ ann: man(10, 5), bob: { ...man(9, 5) } });
  scene.second({ y: 1400 });
  scene.tokens.get("bob").flags = { [MOD]: { onShip: "foe" } };
  scene.move({ x: 1500 }, { ship });
  await settle();
  assert.deepEqual([at("ann"), at("bob")], [[2500, 1500], [1900, 1500]]);
});

test("two ships dragged at once, one onto the other, keep their own crews", async () => {
  const { scene, ship, at } = sea({ ann: man(10, 3), orc: man(10, 13) });
  const foe = scene.second({ y: 2000 }), options = { _movement: { ship: {}, foe: {} } };
  const moves = [[ship, { y: 2000 }], [foe, { y: 1800 }]];
  for (const [doc, to] of moves) for (const f of hooks.preUpdateToken) f(doc, to, options, "gm");
  for (const [doc, to] of moves) Object.assign(doc._source, to);
  for (const [doc, to] of moves) for (const f of hooks.updateToken) f(doc, to, options, "gm");
  await settle();
  assert.deepEqual([at("ann"), at("orc")], [[2000, 2300], [2000, 2100]]);
  scene.move({ y: 1000 }, { ship });
  await settle();
  assert.deepEqual([at("ann"), at("orc")], [[2000, 1300], [2000, 2100]]);
});

/** Turn start as the tracker saves it, and its real Rollback Movement. */
const startTurn = async (doc) => {
  doc.update = async (changes, options) => {
    const { x, y, elevation } = doc._source, moved = {};
    doc.movement = { origin: { x, y, elevation } };
    for (const [k, v] of Object.entries(changes)) {
      if (k.startsWith("flags.")) ((doc.flags ??= {})[MOD] ??= {})[k.split(".").at(-1)] = v;
      else doc._source[k] = moved[k] = v;
    }
    for (const f of hooks.updateToken) f(doc, moved, options, game.user.id);
  };
  doc.getFlag = (_m, k) => doc.flags?.[MOD]?.[k];
  doc.clearMovementHistory = async () => {};
  doc.actor = null;      // no speed to refund here
  globalThis.canvas = { scene: doc.parent, tokens: { get: () => null } };
  game.scenes = [doc.parent];
  game.settings = { get: () => 30 };
  await MovementTracker.resetToken(doc);
};

test("Rollback Movement and Ctrl+Z put someone back on the ship they were on, not the one they stepped to", async () => {
  for (const back of ["rollback", "undo", "walk"]) {
    const { scene, ship, at } = sea({ ann: man(10, 5) });
    scene.second({ y: 1400 });
    const ann = scene.tokens.get("ann");
    await startTurn(ann);
    scene.walk("ann", { y: 1800 });
    if (back === "rollback") {
      scene.walk("ann", { y: 1600 });              // already back in the overlap, as the other ship's
      await MovementTracker.rollback("ann");
    } else scene.walk("ann", { y: 1500 }, back === "undo" ? { isUndo: true } : {});
    await settle();
    assert.deepEqual(at("ann"), [2000, 1500]);
    reload(scene);
    scene.move({ x: 1500 }, { ship });
    await settle();
    assert.deepEqual(at("ann"), [back === "walk" ? 2000 : 2500, 1500], back);
  }
});

test("whose ship someone is on is saved again when a save was refused", async () => {
  const { scene, ship, at } = sea({ ann: man(10, 3), orc: man(10, 13) });
  scene.second({ y: 2000 });
  scene.refuse = true;
  const logged = console.error; console.error = () => {};
  scene.move({ y: 1800 }, { ship });
  await settle();
  console.error = logged;
  assert.equal(scene.refuse, false, "the first save was refused");
  scene.move({ x: 1100 }, { ship });
  await settle();
  reload(scene);
  scene.move({ y: 1000 }, { ship });
  await settle();
  assert.deepEqual([at("ann"), at("orc")], [[2100, 1300], [2000, 2300]]);
});

test("off the ship, the mark goes: from the water into the overlap is the top ship's", async () => {
  const { scene, ship, at } = sea({ ann: man(10, 9) });
  scene.second({ y: 1400 });                       // she is on this one, the lower
  scene.walk("ann", { y: 1500 });
  await settle();
  assert.equal(scene.tokens.get("ann").flags[MOD].onShip, "foe");
  scene.walk("ann", { y: 1200 });                  // on the first ship alone
  scene.walk("ann", { y: 500 });                   // in the water
  await settle();
  assert.equal(scene.tokens.get("ann").flags[MOD].onShip, null);
  scene.walk("ann", { y: 1500 });
  scene.move({ x: 1500 }, { ship });
  await settle();
  assert.deepEqual(at("ann"), [2500, 1500]);
});

test("Place Tokens marks those it sets down as that ship's", async () => {
  const { scene, ship, boat } = sea({});
  const created = [];
  scene.createEmbeddedDocuments = async (_type, data) => { created.push(...data); };
  globalThis.canvas = { scene };
  globalThis.fromUuid = async () => ({ name: "Cap", getTokenDocument: async (data) => ({ toObject: () => ({ ...data }) }) });
  const sheet = Object.assign(Object.create(BoatSheet.prototype), { document: { ...boat, getActiveTokens: () => [{ x: ship._source.x, y: ship._source.y, document: { ...ship._source, id: ship.id, parent: scene } }] } });
  await sheet._onPlaceTokens();
  assert.equal(created.length, 1);
  assert.equal(created[0].flags[MOD].onShip, ship.id);
});

test("a turn that started on the other ship, where they overlap, doesn't sail off with this one", async () => {
  const { scene, ship } = sea({ ann: man(10, 2), bob: man(9, 2) });
  scene.second({ y: 1400 });
  const start = { x: 2000, y: 1500, elevation: 0 };
  scene.tokens.get("ann").flags = { [MOD]: { turnStart: { ...start, onShip: "foe" } } };
  scene.tokens.get("bob").flags = { [MOD]: { turnStart: { ...start, onShip: "ship" } } };
  scene.move({ x: 1500 }, { ship });
  await settle();
  assert.deepEqual(["ann", "bob"].map((id) => scene.tokens.get(id).flags[MOD].turnStart.x), [2000, 2500]);
});
