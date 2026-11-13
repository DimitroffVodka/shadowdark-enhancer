/**
 * Auto NPC combat: the decisions, with no Foundry in them.
 *
 * A hostile NPC's turn is: pick the nearest enemy, walk until a whole attack
 * routine reaches, roll it. Core Rulebook p.88: a turn is one action
 * and a move of near, split up however the creature wants.
 */

/** Core Rulebook p.85: close is 5 feet, near is up to 30 feet, far is within sight. */
export const RANGE_FEET = Object.freeze({ close: 5, near: 30, nearLine: 30, doubleNear: 60, far: Infinity });

/** Do two token rectangles (pixels) share any ground? */
export function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/**
 * Feet between two token rectangles (pixels), edge to edge, so a large
 * creature reaches from its side and not its middle. Touching is one square.
 * ponytail: a diagonal counts as one square whatever the scene's diagonal
 * rule says; read the grid's own measure if a table plays 5-10-5.
 */
export function gapFeet(a, b, gridSize, gridDistance) {
  const gap = (lo1, len1, lo2, len2) => Math.max(0, Math.max(lo1, lo2) - Math.min(lo1 + len1, lo2 + len2));
  const cells = Math.max(gap(a.x, a.width, b.x, b.width), gap(a.y, a.height, b.y, b.height)) / gridSize;
  return (Math.round(cells) + 1) * gridDistance;
}

/** The candidate nearest to `me`; the first one wins a tie. Null when there are none. */
export function nearest(me, candidates, gridSize, gridDistance) {
  let best = null, bestFeet = Infinity;
  for (const candidate of candidates) {
    const feet = gapFeet(me, candidate.rect, gridSize, gridDistance);
    if (feet < bestFeet) { best = candidate; bestFeet = feet; }
  }
  return best;
}

/**
 * A monster's attack line as the routines it offers. Core Rulebook p.189: the
 * attacks a monster can make per turn are listed after ATK. The book joins the
 * entries with "and" or "or", read here as plain English: "2 claw and 1 bite"
 * is one routine of both, "1 club or 1 shortbow" is two routines to choose
 * between. The system keeps that line only as text in the actor's notes (its
 * importer splits on the joining word and drops it), so it is read from there.
 *
 * Each entry carries the book's own count, which is not always a number
 * ("1d4 lightning bolt"), and the sheet item it names, or null when the line
 * names something with no attack item ("1 spell"). An item the line does not
 * name (added by hand, or no ATK line at all) is a routine of its own, the
 * "or" reading, marked `assumed`.
 * @param {{name: string, num?: number}[]} attacks  The actor's attack items, in sheet order.
 * @param {string} notes  The actor's notes, HTML or plain.
 * @returns {{attack: object|null, count: string, name: string, assumed?: boolean}[][]}
 */
export function attackRoutines(attacks, notes) {
  const line = /\bATK\s+(.*?)(?:,\s*MV\b|$)/is.exec(String(notes ?? "").replace(/<[^>]+>/g, " "))?.[1]?.trim() ?? "";
  // The monster importer's split (statblock-parser.mjs parseAttacks): only before a
  // count or "spell", so an attack NAME with "and" in it stays whole.
  const parts = line ? line.split(/\s+(and|or)\s+(?=\d|spells?\b)/i) : [];
  const routines = [], left = attacks.filter(a => a.name);
  let current = null;
  for (let i = 0; i < parts.length; i += 2) {
    if (!current || /^or$/i.test(parts[i - 1])) routines.push(current = []);
    const [, count = "1", rest = ""] = /^(\d+d\d+|\d+)?\s*(.*)$/s.exec(parts[i].trim());
    // "bite" is inside "poison bite" too: the longest name the clause holds is the one it means.
    const attack = left.filter(a => rest.toLowerCase().includes(a.name.toLowerCase())).sort((x, y) => y.name.length - x.name.length)[0] ?? null;
    if (attack) left.splice(left.indexOf(attack), 1);
    const name = attack?.name ?? /^(.*?)(?:\s*\(|\s+[+-]\d|$)/.exec(rest)[1].trim();
    if (name) current.push({ attack, count, name });
  }
  return [...routines.filter(r => r.length), ...left.map(a => [{ attack: a, count: String(a.num ?? 1), name: a.name, assumed: true }])];
}

/**
 * The sheet's tally: what is left of each routine this turn, given how many
 * swings of each attack have been made. A count that is dice ("1d4 lightning
 * bolt") has no number to count down, so it is never spent. Once any routine
 * of a choice is started, the others are `passed`.
 * @param {object[][]} routines  From attackRoutines.
 * @param {(attack: object) => number} usedOf  Swings made with an attack so far.
 * @returns {{passed: boolean, entries: object[]}[]}  Each entry adds `left` (null for a dice count) and `done`.
 */
export function routineTally(routines, usedOf) {
  const started = routines.map(r => r.some(e => e.attack && usedOf(e.attack) > 0));
  return routines.map((routine, n) => ({
    passed: started.includes(true) && !started[n],
    entries: routine.map(e => {
      const total = /^\d+$/.test(e.count) ? Number(e.count) : null, used = e.attack ? usedOf(e.attack) : 0;
      return { ...e, left: total === null ? null : Math.max(0, total - used), done: total !== null && used >= total };
    }),
  }));
}

/**
 * What to swing from `feet` away: the routine that lands the most attacks from
 * there, the earlier one on a tie. `full` says every attack of it reaches, so
 * there is nothing to gain by closing in. Null when nothing reaches. An attack
 * with no range listed is a close one, the system's own default.
 * @returns {{attacks: object[], swings: number, full: boolean}|null}
 */
export function bestRoutine(routines, feet) {
  let best = null;
  for (const routine of routines) {
    const attacks = routine.filter(a => (a.ranges?.length ? a.ranges : ["close"]).some(r => (RANGE_FEET[r] ?? 0) >= feet));
    const swings = attacks.reduce((n, a) => n + (a.num ?? 1), 0);
    if (swings > (best?.swings ?? 0)) best = { attacks, swings, full: attacks.length === routine.length };
  }
  return best;
}

/**
 * How far along a route to walk: the index of the square to stop on, or -1 to
 * stay put. Stops at the first free square a whole routine reaches from; otherwise
 * goes as far as the move allows. Never ends on a taken square.
 * @param {object} o
 * @param {number[]} o.costs            Feet walked to reach each square of the route.
 * @param {number} o.budget             Feet the creature may move this turn.
 * @param {(i: number) => boolean} o.reaches  A whole routine reaches the target from square i.
 * @param {(i: number) => boolean} o.free     Square i has nobody on it.
 */
export function planStop({ costs, budget, reaches, free }) {
  let stop = -1;
  for (let i = 0; i < costs.length && costs[i] <= budget; i++) {
    if (!free(i)) continue;
    stop = i;
    if (reaches(i)) break;
  }
  return stop;
}
