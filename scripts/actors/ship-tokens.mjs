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
const poseOf = ({ _source: s }) => ({ x: s.x, y: s.y, width: s.width, height: s.height, rotation: s.rotation, elevation: s.elevation });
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
/** Feet this client's ship moves count for in the fight, until they are saved. */
const counting = new Map();

function onPreUpdateToken(doc, changes, options) {
  if (!isShip(doc) || options[MODULE_ID]?.shipDress || !isBattleScale(doc.parent?.grid)) return;
  const moves = "x" in changes || "y" in changes;
  if (!moves && !("rotation" in changes)) return;
  const from = poseOf(doc);
  const feet = moves ? segmentFeet({
    oldX: from.x, oldY: from.y, newX: changes.x ?? from.x, newY: changes.y ?? from.y,
    gridSize: gridOf(doc), gridDistance: doc.parent.grid.distance, diagonals: doc.parent.grid.diagonals,
  }) : 0;
  const verdict = shipMapMove(doc, { feet, undo: !!options.isUndo });
  if (!verdict.ok) {
    ui.notifications?.warn(game.i18n.format(verdict.why, { name: doc.name, feet: verdict.left }));
    return false;
  }
  if (verdict.moved !== undefined) counting.set(doc.uuid, verdict.moved);
  if (verdict.placed) ui.notifications?.info(game.i18n.format("SDE.ship.notify.placed", { name: doc.name }));
  // Every client is told where it was: the one that carries the crew may not have seen this ship move before.
  options[MODULE_ID] = { ...options[MODULE_ID], shipFrom: { ...options[MODULE_ID]?.shipFrom, [doc.id]: from } };
}

/** Core's Automatic Token Rotation would swing the ship about with everyone on it at each drag, and reads our pictures as facing down. */
function onPreMoveToken(doc, movement) {
  if (isShip(doc) && (isBattleScale(doc.parent?.grid) || isShipArt(doc._source.texture?.src))) movement.autoRotate = false;
}

function onUpdateToken(doc, changes, options, userId) {
  if (!isShip(doc)) return passengerUpdated(doc, changes, options);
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
  const rides = board(doc, from, to, { dragged: new Set(Object.keys(options._movement ?? {})), carrier: game.users.activeGM ?? game.users.get(userId) });
  if (!rides.length) return;
  for (const [t, ride] of rides) if (t.object) drawRide(t, ride);
  if (game.users.activeGM ? isActiveGM() : userId === game.user.id) {
    carry(doc, rides).catch((err) => console.error(`${MODULE_ID} | carrying a ship's crew`, err));
  } else setTimeout(() => { for (const [t, ride] of rides) giveUp(t, ride); }, 5000);
}

/** Everyone standing on the ship whom the client that saves the carry may move: every client finds the same ones. */
function board(ship, from, to, { dragged, carrier }) {
  const grid = gridOf(ship), src = ship._source.texture?.src, rides = [];
  for (const t of ship.parent.tokens) {
    if (t === ship || dragged.has(t.id) || isShip(t) || (t._source.level ?? null) !== (ship._source.level ?? null) || !t.canUserModify(carrier, "update")) continue;
    const start = { ...poseOf(t), ...riding.get(t.uuid)?.goal };
    if (!isAboard(from, src, start, grid)) continue;
    const ride = { ship, from, start, goal: carried(from, to, start, grid) };
    riding.set(t.uuid, ride);
    rides.push([t, ride]);
  }
  return rides;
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
      Object.assign(drawn, onDeck(from, ship, start, grid));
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
  Hooks.on("deleteToken", (doc) => { poses.delete(doc.uuid); riding.delete(doc.uuid); });
  Hooks.on("refreshToken", onRefreshToken);
  // Boats made before ships had pictures: once, by the active GM, and only where nobody chose a picture.
  Hooks.once("ready", () => {
    if (!isActiveGM()) return;
    (async () => {
      for (const a of game.actors.filter((x) => x.type === BOAT)) {
        const art = actorArt(a, a.system.boatType);
        if (!Object.keys(art).length) continue;
        await a.update(art);
        await dressPlaced(a);
      }
    })().catch((err) => console.error(`${MODULE_ID} | ship pictures`, err));
  });
}
