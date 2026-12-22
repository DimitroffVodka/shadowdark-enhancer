/**
 * Shadowdark Enhancer — ships as tokens (#603 Phase 3), the pure half.
 *
 * Each boat type of PGWR p.118 has a picture and a real size: five hulls for eight types, the Raft sharing the
 * rowboat, the Junk the galleon, the Sloop and the Sailboat a schooner; the Longboat is a longship. The pictures lie bow to the right at rotation 0,
 * 100 px a square. Positions are token documents' top-left pixels and sizes grid squares, as Foundry stores them;
 * Foundry turns only a token's picture, about its middle, so who is aboard a turned ship is worked out here.
 */

import { MODULE_ID } from "../shared/module-id.mjs";

export const SHIP_ART_DIR = `modules/${MODULE_ID}/assets/ships`;

/**
 * The hulls. `deck` is the rectangle of squares that are all deck, where a battle sets people down; `outline` is the
 * hull's edge, its rail included, both in squares from the picture's top-left corner.
 */
const HULLS = {
  rowboat: { width: 10, height: 4, deck: [2, 1, 8, 3], outline: [[0.5, 2], [2, 1], [4, 0.4], [6, 0.4], [8, 1.1], [9.5, 2], [8, 2.9], [6, 3.6], [4, 3.6], [2, 3]] },
  longship: { width: 18, height: 4, deck: [2, 1, 15, 3], outline: [[0.5, 2], [2, 1], [4, 0.4], [14, 0.4], [16, 1.2], [17.5, 2], [16, 2.8], [14, 3.6], [4, 3.6], [2, 3]] },
  canoe: { width: 8, height: 3, deck: [1, 1, 7, 2], outline: [[0.1, 1.5], [1, 0.8], [2, 0.5], [3.5, 0.2], [4.5, 0.2], [6, 0.6], [7, 1], [7.9, 1.5], [7, 2.1], [6, 2.4], [4.5, 2.8], [3.5, 2.8], [2, 2.5], [1, 2.1]] },
  schooner: { width: 15, height: 6, deck: [2, 1, 11, 5], outline: [[0.2, 1.2], [2, 0.9], [4.4, 0.5], [8.6, 0.5], [11, 1.2], [13, 1.7], [14.8, 2.2], [14.8, 3.8], [13, 4.3], [11, 4.8], [8.6, 5.5], [4.4, 5.5], [2, 5], [0.2, 4.8]] },
  galleon: { width: 22, height: 7, deck: [5, 1, 15, 6], outline: [[0.6, 1.7], [3, 0.9], [8, 0.4], [14, 0.4], [17, 1.4], [21.2, 3.2], [21.2, 3.8], [17, 5.6], [14, 6.6], [8, 6.6], [3, 6.1], [0.6, 5.3]] },
};
const TYPES = { raft: "rowboat", canoe: "canoe", rowboat: "rowboat", longboat: "longship", sailboat: "schooner", sloop: "schooner", junk: "galleon", galleon: "galleon" };

/** The hull a boat type has (#602), a key of HULLS; null for a type the book doesn't name. */
export const deckFor = (boatType) => TYPES[String(boatType ?? "").trim().toLowerCase()] ?? null;

/** A boat type's token: its picture, size in squares and deck; null for a type the book doesn't name. */
export function shipLook(boatType) {
  const deck = deckFor(boatType);
  return deck ? { src: `${SHIP_ART_DIR}/${deck}.webp`, ...HULLS[deck] } : null;
}

/** Is this one of our ship pictures? */
export const isShipArt = (src) => String(src ?? "").startsWith(`${SHIP_ART_DIR}/`);

/** The hull behind a token's picture, or a plain box for a picture the GM chose. */
function hullOf(src, { width, height }) {
  const name = isShipArt(src) ? String(src).slice(SHIP_ART_DIR.length + 1).replace(/\.webp$/, "") : null;
  return HULLS[name] ?? { width, height, outline: [[0, 0], [width, 0], [width, height], [0, height]] };
}

/** Turn a vector clockwise by degrees, as Foundry turns a token's picture. */
function turn(x, y, degrees) {
  const a = (degrees * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

const middle = (t, grid) => ({ x: t.x + (t.width * grid) / 2, y: t.y + (t.height * grid) / 2 });

/** The hull's outline as it lies, in px from the token's top-left corner: [{x, y}, ...]. */
export function hullOutline(ship, src, grid) {
  const hull = hullOf(src, ship), cx = (ship.width * grid) / 2, cy = (ship.height * grid) / 2;
  return hull.outline.map(([hx, hy]) => {
    const p = turn((hx / hull.width) * ship.width * grid - cx, (hy / hull.height) * ship.height * grid - cy, ship.rotation ?? 0);
    return { x: p.x + cx, y: p.y + cy };
  });
}

/** Is a token aboard: does its middle stand on the hull, at the ship's own elevation? */
export function isAboard(ship, src, token, grid) {
  if ((token.elevation ?? 0) !== (ship.elevation ?? 0)) return false;
  const c = middle(token, grid), p = { x: c.x - ship.x, y: c.y - ship.y }, edge = hullOutline(ship, src, grid);
  let inside = false;
  for (let i = 0, j = edge.length - 1; i < edge.length; j = i++) {
    const a = edge[i], b = edge[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Where a token standing on a ship is while the ship is on its way from one place and heading to another: its place on the deck stays. */
export function onDeck(from, to, token, grid) {
  const a = middle(from, grid), b = middle(to, grid), c = middle(token, grid);
  const p = turn(c.x - a.x, c.y - a.y, (to.rotation ?? 0) - (from.rotation ?? 0));
  return {
    x: b.x + p.x - (token.width * grid) / 2,
    y: b.y + p.y - (token.height * grid) / 2,
    elevation: (token.elevation ?? 0) + (to.elevation ?? 0) - (from.elevation ?? 0),
  };
}

/** Where they are once it has arrived, in the whole pixels a token is saved at. */
export function carried(from, to, token, grid) {
  const at = onDeck(from, to, token, grid);
  return { ...at, x: Math.round(at.x), y: Math.round(at.y) };
}

/** The grid spaces a ship's token lies on, turned as it is drawn: many on a battle map, one on a hex map. */
export function shipCells(doc, grid) {
  const middle = doc.getCenterPoint();   // its elevation too: Foundry's neighbours are on one level
  if (grid.isHexagonal || !(doc.width > 1 || doc.height > 1)) return [grid.getOffset(middle)];
  const { x, y, width, height } = doc, cells = [];
  const from = { x, y, width, height, rotation: 0 }, to = { ...from, rotation: doc.lockRotation ? 0 : doc.rotation };
  for (let c = 0.5; c < width; c++) for (let r = 0.5; r < height; r++) {
    const p = onDeck(from, to, { x: x + c * grid.size, y: y + r * grid.size, width: 0, height: 0 }, grid.size);
    cells.push(grid.getOffset({ ...middle, x: p.x, y: p.y }));
  }
  return cells;
}

/** Where the nth person set down on a ship's token stands: along the deck, row by row. Null when the token hasn't its type's size. */
export function deckSpot(doc, boatType, n, grid) {
  const look = shipLook(boatType);
  if (!look || doc.width !== look.width || doc.height !== look.height) return null;
  const [c0, r0, c1, r1] = look.deck, cols = c1 - c0, { x, y, width, height, elevation } = doc;
  const from = { x, y, width, height, elevation, rotation: 0 };
  return carried(from, { ...from, rotation: doc.lockRotation ? 0 : doc.rotation }, {
    x: x + (c0 + (n % cols)) * grid, y: y + (r0 + (Math.floor(n / cols) % (r1 - r0))) * grid, width: 1, height: 1, elevation,
  }, grid);
}

/** Did the ship go anywhere, or turn, between two places? */
export const shipMovedBetween = (a, b) => ["x", "y", "rotation", "elevation"].some((k) => (a[k] ?? 0) !== (b[k] ?? 0));

/** A scene ships have their real size on: a square or gridless one whose square is a few feet. On a hex map a ship is one hex. */
export const isBattleScale = (grid) => !!grid && !grid.isHexagonal && Number(grid.distance) <= 10 && !/mi|km|league|hex/i.test(grid.units ?? "");

/**
 * What a boat's token takes on for its type: the picture, and its size about the same middle. Null when nothing is
 * to change. A picture the GM chose is left alone, and so is a size that is neither 1x1 nor the size of our picture.
 * @param {{x:number, y:number, width:number, height:number, src:string}} token
 * @param {string} boatType
 * @param {{grid:number, battle:boolean, placeholder:(src:string) => boolean}} on  battle: isBattleScale of its scene
 */
export function dressShip(token, boatType, { grid, battle, placeholder }) {
  const look = shipLook(boatType);
  if (!look || !(isShipArt(token.src) || placeholder(token.src))) return null;
  const out = {};
  if (token.src !== look.src) out["texture.src"] = look.src;
  const own = hullOf(token.src, { width: 1, height: 1 });
  const ours = (token.width === 1 && token.height === 1) || (token.width === own.width && token.height === own.height);
  if (battle && ours && (token.width !== look.width || token.height !== look.height)) {
    const snap = (v) => Math.round(v / grid) * grid;
    Object.assign(out, {
      width: look.width, height: look.height,
      x: token.x + snap(((token.width - look.width) * grid) / 2), y: token.y + snap(((token.height - look.height) * grid) / 2),
    });
  }
  return Object.keys(out).length ? out : null;
}

/** Where a battle sets the ship down: its token centred on a point, on the grid. */
export const shipAt = (look, { x, y }, grid) => ({
  x: Math.round((x - (look.width * grid) / 2) / grid) * grid, y: Math.round((y - (look.height * grid) / 2) / grid) * grid,
});

/** The deck of a ship set down unturned, as a party zone: [x0, y0, x1, y1] px. */
export const deckZone = (look, at, grid) => [at.x + look.deck[0] * grid, at.y + look.deck[1] * grid, at.x + look.deck[2] * grid, at.y + look.deck[3] * grid];

/**
 * A ship moved on the map in a fight (PGWR p.118): near on its captain's turn, double near when Fast, in as many drags
 * as it likes. Turning on the spot is free then. The GM is never stopped: a move the rule would refuse is the GM
 * placing the ship, and isn't its move.
 * @param {object} p
 * @param {string|null} p.why    why the ship may not move now (moveRefusal, not counting a move already made)
 * @param {number} p.feet        how far this goes (0: it only turns)
 * @param {number} p.used        feet it already moved this round
 * @param {number} p.limit       feet it may move in a round
 * @param {boolean} p.isGM
 * @returns {{ok:boolean, why?:string, moved?:number, placed?:boolean}}  moved: the feet used after it, when it counts
 */
export function mapMove({ why, feet, used, limit, isGM }) {
  const refusal = why ?? (used + feet > limit ? "SDE.ship.refuse.tooFar" : null);
  if (refusal) return isGM ? { ok: true, placed: feet > 0 } : { ok: false, why: refusal };
  return feet > 0 ? { ok: true, moved: used + feet } : { ok: true };
}
