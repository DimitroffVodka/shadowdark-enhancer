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
 */

import { MODULE_ID } from "../shared/module-id.mjs";
import { isActiveGM } from "../shared/gm-relay.mjs";
import { _isPlaceholderArt } from "../shared/art-utils.mjs";
import { carryMovementId } from "../mounted/mounted-core.mjs";
import { segmentFeet } from "../crawl-strip/movement-calc.mjs";
import { shipMapMove, recordMapMove } from "./ship-combat.mjs";
import { carried, dressShip, hullOutline, isAboard, isBattleScale, isShipArt, shipLook, shipMovedBetween } from "./ship-tokens-core.mjs";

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
/** Where a carry still under way is putting a token: the next one starts from there. */
const bound = new Map();
/** Feet this client's ship moves count for in the fight, until they are saved. */
const counting = new Map();

function onPreUpdateToken(doc, changes, options) {
  if (!isShip(doc) || options[MODULE_ID]?.shipDress || !isBattleScale(doc.parent?.grid)) return;
  const moves = "x" in changes || "y" in changes;
  // Core's "rotate in movement direction" reads a picture as facing down; ours face right.
  if (options._movement?.[doc.id]?.autoRotate && "rotation" in changes && isShipArt(doc._source.texture?.src)) {
    changes.rotation = (changes.rotation + 90) % 360;
  }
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

function onUpdateToken(doc, changes, options, userId) {
  if (!isShip(doc)) return;
  const from = poses.get(doc.uuid) ?? options[MODULE_ID]?.shipFrom?.[doc.id];
  const to = poseOf(doc);
  poses.set(doc.uuid, to);
  if (userId === game.user.id && counting.has(doc.uuid)) {
    const feet = counting.get(doc.uuid);
    counting.delete(doc.uuid);
    recordMapMove(doc.actor, feet).catch((err) => console.error(`${MODULE_ID} | ship move`, err));
  }
  if (!from || options[MODULE_ID]?.shipDress || !shipMovedBetween(from, to) || !isBattleScale(doc.parent?.grid)) return;
  if (!(game.users.activeGM ? isActiveGM() : userId === game.user.id)) return;
  // Those dragged together with the ship go where they were dragged.
  carry(doc, from, to, new Set(Object.keys(options._movement ?? {}))).catch((err) => console.error(`${MODULE_ID} | carrying a ship's crew`, err));
}

/** Everyone standing on the ship goes along with it, in one update. */
async function carry(ship, from, to, dragged) {
  const scene = ship.parent, grid = gridOf(ship), src = ship._source.texture?.src;
  const action = ship.movement?.passed?.waypoints?.at(-1)?.action;
  const moves = {}, mine = new Map();
  for (const t of scene.tokens) {
    if (t === ship || dragged.has(t.id) || isShip(t) || (t._source.level ?? null) !== (ship._source.level ?? null) || !t.canUserModify(game.user, "update")) continue;
    const at = { ...poseOf(t), ...bound.get(t.uuid) };
    if (!isAboard(from, src, at, grid)) continue;
    const goal = carried(from, to, at, grid);
    bound.set(t.uuid, goal);
    mine.set(t.uuid, goal);
    // A ship that only turned, or was teleported or undone, has no walk for them to share.
    moves[t.id] = { destination: { ...goal, action: action ?? CONFIG.Token.movement.defaultAction }, id: carryMovementId(foundry.utils.randomID(8)) };
  }
  if (!mine.size) return;
  try {
    await scene.moveTokens(moves, { isUndo: true, [MODULE_ID]: { partyFollow: true } });
  } finally {
    for (const [uuid, goal] of mine) if (bound.get(uuid) === goal) bound.delete(uuid);
  }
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
  Hooks.on("preUpdateToken", onPreUpdateToken);
  Hooks.on("updateToken", onUpdateToken);
  Hooks.on("deleteToken", (doc) => { poses.delete(doc.uuid); });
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
