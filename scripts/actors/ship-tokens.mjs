/**
 * Shadowdark Enhancer — ships as tokens (#603 Phase 3), the Foundry half.
 *
 * A boat's token has the picture of its type and, on a battle map, its real size; it lies under the creatures. Drag
 * or turn it and everyone standing on it goes along, keeping their place on the deck. In a fight a move on the map
 * is the ship's move by the book (PGWR p.118): on its captain's turn, near or double near, and its siege weapons
 * can't fire that round. On a hex map a ship is one hex, as before, and none of this applies.
 *
 * The active GM's client carries the crew, whoever moved the ship: a captain's player owns the ship and not the rest
 * of those aboard. With no GM connected the mover's client carries those it may move. The carry is one update of
 * them all, marked as a mount's carry is (mounted-core): it charges no movement, is locked by no turn, marches no
 * party, ends no riding pair and stays out of the undo history, so Ctrl+Z on the ship brings everyone back with it.
 *
 * Where two ships lie over each other, everyone stays with the ship they were on until they step off it: who that is
 * is worked out before each move, and saved on their token (`onShip`) for as long as their spot alone can't tell.
 *
 * A ship keeps its heading as it sails; it is turned by hand. Every client draws those aboard in their place on the
 * deck at each frame of the ship's glide, from the ship's own update: the carry lands later and only saves it.
 */

import { MODULE_ID } from "../shared/module-id.mjs";
import { isActiveGM } from "../shared/gm-relay.mjs";
import { _isPlaceholderArt } from "../shared/art-utils.mjs";
import { carryMovementId } from "../mounted/mounted-core.mjs";
import { segmentFeet } from "../crawl-strip/movement-calc.mjs";
import { shipMapMove, recordMapMove } from "./ship-combat.mjs";
import { carried, dressShip, hullOutline, isAboard, isBattleScale, isShipArt, onDeck, shipLook, shipMovedBetween } from "./ship-tokens-core.mjs";

const BOAT = `${MODULE_ID}.boat`;
/** Our own writes of a ship's picture and size: not a move, and nobody is carried. */
const DRESS = { isUndo: true, animate: false, [MODULE_ID]: { shipDress: true } };

const isShip = (doc) => doc?.actor?.type === BOAT;
const gridOf = (doc) => doc.parent?.grid?.size ?? 100;
/** Where a token is and lies, as drawn: Foundry doesn't turn the picture of one whose rotation is locked. */
const asDrawn = (s) => ({ x: s.x, y: s.y, width: s.width, height: s.height, rotation: s.lockRotation ? 0 : s.rotation, elevation: s.elevation });
const poseOf = (doc) => asDrawn(doc._source);
const lookNow = (doc) => ({ ...poseOf(doc), src: doc._source.texture?.src });

// ─── Picture and size ───────────────────────────────────────────────────────

const dressed = (doc) => dressShip(lookNow(doc), doc.actor?.system?.boatType, { grid: gridOf(doc), battle: isBattleScale(doc.parent?.grid), placeholder: _isPlaceholderArt });

/** The actor's own picture and its prototype token's, for its type: only where nobody chose one. */
function actorArt(actor, boatType) {
  const look = shipLook(boatType);
  const free = (src) => isShipArt(src) || _isPlaceholderArt(src);
  if (!look) return {};
  return {
    ...(free(actor.img) && actor.img !== look.src ? { img: look.src } : {}),
    ...(actor.prototypeToken && free(actor.prototypeToken.texture?.src) && actor.prototypeToken.texture?.src !== look.src
      ? { prototypeToken: { texture: { src: look.src } } } : {}),
  };
}

/** The ship's tokens already on scenes take on its type. */
async function dressPlaced(actor) {
  for (const scene of game.scenes) {
    const updates = scene.tokens.filter((t) => t.actorId === (actor.token?.actorId ?? actor.id) && (!actor.isToken || t === actor.token) && isShip(t))
      .map((t) => ({ t, change: dressed(t) })).filter((x) => x.change).map(({ t, change }) => ({ _id: t.id, ...change }));
    if (updates.length) await scene.updateEmbeddedDocuments("Token", updates, { ...DRESS });
  }
}

function onPreCreateToken(doc) {
  if (!isShip(doc)) return;
  const change = dressed(doc) ?? {};
  // Under everyone: a creature set down before the ship still stands on it.
  if (isBattleScale(doc.parent?.grid)) change.sort = Math.min(0, ...doc.parent.tokens.map((t) => t.sort)) - 1;
  doc.updateSource(change);
}

// ─── Moving ─────────────────────────────────────────────────────────────────

/** Where each ship was after its last update this client saw: two quick turns can both leave before either is saved. */
const poses = new Map();
/** Those a ship is taking along, by token uuid, until it has arrived and that is saved: {ship, from, start, goal}. The next move starts from the goal. */
const riding = new Map();
/** The ship each person belongs to where two overlap, its token id by theirs: ahead of the `onShip` flag, which is saved later. */
const berths = new Map();
/** Spots where ships overlapped that someone stepped away from, [{x, y, ship}] by token uuid: Ctrl+Z puts them back on that ship. */
const stepsOff = new Map();
/** Feet this client's ship moves count for in the fight, until they are saved. */
const counting = new Map();
/** Where this client's GM placed ships, [{from, to, round}] by uuid: undoing one of these that round gives the ship's own move nothing back. */
const placings = new Map();
const roundNow = () => `${game.combat?.id}.${game.combat?.round}`;

/** Is this undo one of those? It is taken off the list. */
function undoesPlacing(doc, from, to) {
  const list = placings.get(doc.uuid) ?? [];
  const i = list.findLastIndex((p) => p.round === roundNow() && p.from.x === to.x && p.from.y === to.y && p.to.x === from.x && p.to.y === from.y);
  if (i >= 0) list.splice(i, 1);
  return i >= 0;
}

function onPreUpdateToken(doc, changes, options) {
  if (!isShip(doc) || options[MODULE_ID]?.shipDress || !isBattleScale(doc.parent?.grid)) return;
  const moves = "x" in changes || "y" in changes;
  if (!moves && !("rotation" in changes)) return;
  const from = poseOf(doc), to = { x: changes.x ?? from.x, y: changes.y ?? from.y };
  // However short, a move is a move: 5 ft at least.
  const feet = to.x !== from.x || to.y !== from.y ? Math.max(5, segmentFeet({
    oldX: from.x, oldY: from.y, newX: to.x, newY: to.y,
    gridSize: gridOf(doc), gridDistance: doc.parent.grid.distance, diagonals: doc.parent.grid.diagonals,
  })) : 0;
  const verdict = options.isUndo && undoesPlacing(doc, from, to) ? { ok: true } : shipMapMove(doc, { feet, undo: !!options.isUndo });
  if (!verdict.ok) {
    ui.notifications?.warn(game.i18n.format(verdict.why, { name: doc.name, feet: verdict.left }));
    return false;
  }
  if (verdict.moved !== undefined) counting.set(doc.uuid, verdict.moved);
  if (verdict.placed) {
    ui.notifications?.info(game.i18n.format("SDE.ship.notify.placed", { name: doc.name }));
    placings.set(doc.uuid, [...(placings.get(doc.uuid) ?? []), { from, to, round: roundNow() }]);
  }
  // Every client is told where it was: the one that carries the crew may not have seen this ship move before.
  options[MODULE_ID] = { ...options[MODULE_ID], shipFrom: { ...options[MODULE_ID]?.shipFrom, [doc.id]: from } };
}

/** Core's Automatic Token Rotation would swing the ship about with everyone on it at each drag, and reads our pictures as facing down. */
function onPreMoveToken(doc, movement) {
  if (isShip(doc) && (isBattleScale(doc.parent?.grid) || isShipArt(doc._source.texture?.src))) movement.autoRotate = false;
}

function onUpdateToken(doc, changes, options, userId) {
  if (!isShip(doc)) {
    steppedAboard(doc, changes, options, userId);
    return passengerUpdated(doc, changes, options);
  }
  const from = poses.get(doc.uuid) ?? options[MODULE_ID]?.shipFrom?.[doc.id];
  const to = poseOf(doc);
  poses.set(doc.uuid, to);
  if (userId === game.user.id && counting.has(doc.uuid)) {
    const feet = counting.get(doc.uuid);
    counting.delete(doc.uuid);
    recordMapMove(doc.actor, feet).catch((err) => console.error(`${MODULE_ID} | ship move`, err));
  }
  if (!from || options[MODULE_ID]?.shipDress || !shipMovedBetween(from, to) || !isBattleScale(doc.parent?.grid)) return;
  // Those dragged together with the ship go where they were dragged.
  const rides = board(doc, from, to, { dragged: new Set(Object.keys(options._movement ?? {})), carrier: game.users.activeGM ?? game.users.get(userId), options, userId });
  if (!rides.length) return;
  for (const [t, ride] of rides) if (t.object) drawRide(t, ride);
  if (isCarrier(userId)) {
    carry(doc, rides).catch((err) => console.error(`${MODULE_ID} | carrying a ship's crew`, err));
  } else setTimeout(() => { for (const [t, ride] of rides) giveUp(t, ride); }, 5000);
}

/** Is this the client that saves what a ship's move, made by that user, does to those aboard? */
const isCarrier = (userId) => (game.users.activeGM ? isActiveGM() : userId === game.user.id);

/** The ships whose hulls someone stands on at a place, with each ship where `poseOfShip` has it. */
function shipsUnder(t, at, poseOfShip) {
  return t.parent.tokens.filter((s) => isShip(s) && (s._source.level ?? null) === (t._source.level ?? null)
    && isAboard(poseOfShip(s), s._source.texture?.src, at, gridOf(t)));
}

const savedBerth = (t) => t.flags?.[MODULE_ID]?.onShip ?? null;
const berthOf = (t) => (berths.has(t.uuid) ? berths.get(t.uuid) : savedBerth(t));

/** Which of these they are on: the one they belong to, else the top one. */
const shipOf = (t, ships) => ships.find((s) => s.id === berthOf(t)) ?? ships.reduce((a, b) => (a && (a._source.sort ?? 0) >= (b._source.sort ?? 0) ? a : b), undefined);

/** Everyone standing on the ship whom the client that saves the carry may move: every client finds the same ones. */
function board(ship, from, to, { dragged, carrier, options, userId }) {
  const grid = gridOf(ship), rides = [], berthed = [];
  // The others where they last were: in a drag of two ships the other's turn may be yet to come.
  const others = (s) => poses.get(s.uuid) ?? options[MODULE_ID]?.shipFrom?.[s.id] ?? poseOf(s);
  for (const t of ship.parent.tokens) {
    if (dragged.has(t.id) || isShip(t)) continue;
    const start = { ...poseOf(t), ...riding.get(t.uuid)?.goal };
    const own = shipOf(t, shipsUnder(t, start, (s) => (s === ship ? from : others(s))));
    if (!own) continue;
    let at = start;
    if (own === ship && t.canUserModify(carrier, "update")) {
      const ride = { ship, from, to, start, goal: carried(from, to, start, grid) };
      riding.set(t.uuid, ride);
      rides.push([t, ride]);
      at = { ...start, ...ride.goal };
    }
    if (shipsUnder(t, at, others).length > 1) berthed.push([t, own]);
  }
  keepBerths(ship.parent, berthed, userId);
  return rides;
}

/** The ship someone stands on now, its token id: what their turn start remembers, for Rollback Movement. */
export const shipIdOf = (t) => (isBattleScale(t.parent?.grid) ? shipOf(t, shipsUnder(t, poseOf(t), poseOf))?.id : null) ?? null;

/** Someone moved by themself: where ships overlap they are still on the one they came from, if that is one of them; elsewhere the spot tells. */
function steppedAboard(doc, changes, options, userId) {
  const ours = options[MODULE_ID] ?? {};
  if (ours.shipCarry || !["x", "y", "elevation"].some((k) => k in changes) || !isBattleScale(doc.parent?.grid)) return;
  const at = poseOf(doc), ships = shipsUnder(doc, at, poseOf);
  const { x, y, elevation } = { ...at, ...doc.movement?.origin };
  const left = shipsUnder(doc, { ...at, x, y, elevation }, (s) => ours.shipFrom?.[s.id] ?? poseOf(s));
  let from = shipOf(doc, left)?.id;
  // Taken back to a spot they left: on the ship they were on there, wherever they went since.
  const steps = stepsOff.get(doc.uuid) ?? [];
  if (ours.rollback) from = ours.onShip ?? from;
  else if (options.isUndo) {
    const i = steps.findLastIndex((s) => s.x === at.x && s.y === at.y);
    if (i >= 0) from = steps.splice(i, 1)[0].ship;
  } else if (left.length > 1) stepsOff.set(doc.uuid, [...steps, { x, y, ship: from }]);
  const own = ships.length > 1 ? ships.find((s) => s.id === from) ?? shipOf(doc, ships) : null;
  if (own || berthOf(doc)) keepBerths(doc.parent, [[doc, own]], userId);
}

/** Remember whose ship each is on, [[token, ship or null]], at once here and saved by the client that carries: whatever isn't saved yet, so a refused save is made good by the next move. */
function keepBerths(scene, berthed, userId) {
  for (const [t, ship] of berthed) berths.set(t.uuid, ship?.id ?? null);
  if (!berthed.length || !isCarrier(userId)) return;
  saving = saving.then(async () => {
    const updates = berthed.filter(([t]) => scene.tokens.get(t.id) && berthOf(t) !== savedBerth(t) && t.canUserModify(game.user, "update"))
      .map(([t]) => ({ _id: t.id, [`flags.${MODULE_ID}.onShip`]: berthOf(t) }));
    if (updates.length) await scene.updateEmbeddedDocuments("Token", updates, { isUndo: true });
  }).catch((err) => console.error(`${MODULE_ID} | whose ship they are on`, err));
}

/** Save where they all end up, in one update. */
async function carry(ship, rides) {
  const action = ship.movement?.passed?.waypoints?.at(-1)?.action ?? CONFIG.Token.movement.defaultAction;
  const moves = Object.fromEntries(rides.map(([t, { goal }]) => [t.id, { destination: { ...goal, action }, id: carryMovementId(foundry.utils.randomID(8)) }]));
  try {
    // Not animated by core: they would set off after the ship, each on a straight line of their own.
    await ship.parent.moveTokens(moves, { isUndo: true, animate: false, [MODULE_ID]: { partyFollow: true, shipCarry: true } });
  } finally {
    for (const [t, ride] of rides) giveUp(t, ride);
  }
  // One after another: each reads what the last one saved.
  saving = saving.then(() => carryAnchors(ship, rides)).catch((err) => console.error(`${MODULE_ID} | a crew's turn starts`, err));
}

/** The writes that follow a move, in turn. */
let saving = Promise.resolve();

/** Where their turn started (movement-tracker's Rollback) goes along too, if that was on this ship: back there is back on its deck. */
async function carryAnchors(ship, rides) {
  const grid = gridOf(ship), src = ship._source.texture?.src;
  const updates = rides.flatMap(([t, { from, to, start }]) => {
    const anchor = t.flags?.[MODULE_ID]?.turnStart, at = { ...start, ...anchor };
    if (!anchor || (anchor.onShip ?? ship.id) !== ship.id || !ship.parent.tokens.get(t.id) || !isAboard(from, src, at, grid)) return [];
    return [{ _id: t.id, [`flags.${MODULE_ID}.turnStart`]: carried(from, to, at, grid) }];
  });
  // isUndo: out of the undo history, or Ctrl+Z would take this back and not the ship's move.
  if (updates.length) await ship.parent.updateEmbeddedDocuments("Token", updates, { isUndo: true });
}

const isSaved = (doc, { goal }) => doc._source.x === goal.x && doc._source.y === goal.y;

/** The carry is over: if it didn't save this one there, they are drawn where they really are. */
function giveUp(doc, ride) {
  if (riding.get(doc.uuid) !== ride || (isSaved(doc, ride) && shipGlide(ride.ship) > 0)) return;
  riding.delete(doc.uuid);
  if (!isSaved(doc, ride)) doc.object?.stopAnimation();
}

/** How long the ship's glide or turn on this client still takes, in ms; 0 at rest. */
function shipGlide(ship) {
  const token = ship.object;
  if (!token) return 0;
  return Math.max(0, ...[token.animationName, token.movementAnimationName].map((name) => {
    const context = token.animationContexts.get(name);
    return context ? context.chain.reduce((ms, link) => ms + link.options.duration, context.duration - context.time) : 0;
  }));
}

/** Draw a passenger in their place on the deck at every frame until the ship is there. */
function drawRide(doc, ride) {
  const { ship, from, start, goal } = ride, grid = gridOf(ship);
  const leg = () => ship.object?.animationContexts.get(ship.object.movementAnimationName), first = leg();
  let again = false;
  doc.object.animate({ x: goal.x, y: goal.y, elevation: goal.elevation }, {
    name: doc.object.movementAnimationName, duration: shipGlide(ship),
    // The ship's document holds its place in the glide; its animation began first, so it is this frame's.
    ontick: (_ms, _animation, drawn) => {
      Object.assign(drawn, onDeck(from, asDrawn(ship), start, grid));
      // Each leg of its path is an animation of its own, begun after ours: get behind it again, or trail it by a frame.
      if (again || !leg() || leg() === first) return;
      again = true;
      queueMicrotask(() => { if (riding.get(doc.uuid) === ride && doc.object) drawRide(doc, ride); });
    },
  }).then(() => { if (riding.get(doc.uuid) === ride && isSaved(doc, ride) && !shipGlide(ship)) riding.delete(doc.uuid); });
}

/** A passenger's own update while the ship is under way: core has just put them where they are saved. */
function passengerUpdated(doc, changes, options) {
  const ride = riding.get(doc.uuid);
  if (!ride) return;
  // Moved by someone else: that is where they are.
  if (!options[MODULE_ID]?.shipCarry && ("x" in changes || "y" in changes)) riding.delete(doc.uuid);
  else if (doc.object) drawRide(doc, ride);
}

// ─── The canvas ─────────────────────────────────────────────────────────────

/** A turned ship is clicked, and outlined, where its hull lies: Foundry turns the picture and leaves the box. */
function onRefreshToken(token, flags) {
  if (!isShip(token.document) || !isBattleScale(token.document.parent?.grid)) return;
  if (!(flags.refreshShape || flags.refreshRotation || flags.refreshSize || flags.refreshBorder)) return;
  const { width, height, rotation, lockRotation, texture } = token.document;
  const hull = new PIXI.Polygon(hullOutline({ width, height, rotation: lockRotation ? 0 : rotation }, texture.src, gridOf(token.document)));
  token.hitArea = hull;
  foundry.canvas.borders.drawBorder(token.border, hull, { alignment: 1, dashed: token.document.hidden });
}

export function registerShipTokens() {
  Hooks.on("preCreateActor", (actor) => {
    const art = actor.type === BOAT ? actorArt(actor, actor.system?.boatType) : {};
    if (Object.keys(art).length) actor.updateSource(art);
  });
  Hooks.on("preUpdateActor", (actor, changes) => {
    const type = changes.system?.boatType;
    if (actor.type === BOAT && type !== undefined) foundry.utils.mergeObject(changes, actorArt(actor, type));
  });
  Hooks.on("updateActor", (actor, changes) => {
    if (actor.type !== BOAT || changes.system?.boatType === undefined || !isActiveGM()) return;
    dressPlaced(actor).catch((err) => console.error(`${MODULE_ID} | ship tokens`, err));
  });
  Hooks.on("preCreateToken", onPreCreateToken);
  Hooks.on("preMoveToken", onPreMoveToken);
  Hooks.on("preUpdateToken", onPreUpdateToken);
  Hooks.on("updateToken", onUpdateToken);
  Hooks.on("deleteToken", (doc) => { for (const map of [poses, riding, placings, berths, stepsOff]) map.delete(doc.uuid); });
  Hooks.on("refreshToken", onRefreshToken);
  // Boats made before ships had pictures: once, by the active GM, and only where nobody chose a picture.
  Hooks.once("ready", () => {
    if (!isActiveGM()) return;
    (async () => {
      for (const a of game.actors.filter((x) => x.type === BOAT)) {
        const art = actorArt(a, a.system.boatType);
        if (!Object.keys(art).length) continue;
        // The actor last: its picture is what says this is done, should it be cut short.
        await dressPlaced(a);
        await a.update(art);
      }
    })().catch((err) => console.error(`${MODULE_ID} | ship pictures`, err));
  });
}
