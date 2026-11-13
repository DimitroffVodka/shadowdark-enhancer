import { MODULE_ID } from "../shared/module-id.mjs";
import { isActiveGM } from "../shared/gm-relay.mjs";
import { npcMoveToFt } from "./movement-tracker.mjs";
import { routeToward } from "../party/party-movement-core.mjs";
import { attackRoutines, bestRoutine, gapFeet, nearest, overlaps, planStop } from "./auto-npc-core.mjs";

/**
 * Auto NPC combat: a hostile NPC plays its own turn.
 *
 * On its turn it picks the nearest player character or friendly token in the combat, walks round walls until
 * an attack routine from its stat line reaches ("2 claw and 1 bite" is all
 * three, "club or shortbow" is one), and rolls it through the system's own
 * `rollAttack`, so the card, the crit rules and every `SD-NPC-Attack` listener
 * are the ones a GM's click gets. The setting decides whether it also ends the
 * turn. The rules it stands on are cited in auto-npc-core.mjs.
 *
 * Active-GM gated like turn-skip.mjs: updateCombat fires on every GM client.
 *
 * ponytail: hostile tokens only. A friendly NPC (a hireling, a mount with a
 * rider) stays the GM's to play; open it up once those are told apart.
 * ponytail: special attacks, features and spells are prose in the system, so
 * they are never used here, and there is no morale check (Core Rulebook p.89).
 */

// Long enough to see whose turn it is; the movement tracker's turn-start
// budget reset (same updateCombat) has also landed by then.
const BEAT_MS = 600;
const beat = () => new Promise(resolve => setTimeout(resolve, BEAT_MS));

// Combat id -> the "round:turn" already played, so a second updateCombat for
// the same turn (a reroll, a flag write) does not play it twice.
const _played = new Map();

const hpOf = actor => actor?.system?.attributes?.hp?.value ?? 1;
const alive = c => !c.defeated && hpOf(c.actor) > 0;

/** Core's wall test at the token's own height and level, for moving or seeing. */
const blockedBy = (scene, doc, type) => (a, b) => CONFIG.Canvas.polygonBackends[type].testCollision(
  { ...a, elevation: doc.elevation }, { ...b, elevation: doc.elevation },
  { type, mode: "any", level: scene.levels.get(doc._source.level) ?? scene.initialLevel });

export function registerAutoNpc() {
  Hooks.on("updateCombat", (combat, changes) => {
    if (changes.round === undefined && changes.turn === undefined) return;
    void takeTurn(combat);
  });
  Hooks.on("deleteCombat", combat => _played.delete(combat.id));
}

/**
 * Play the current combatant's turn if it is a hostile NPC.
 * @param {Combat} combat
 */
export async function takeTurn(combat) {
  const mode = game.settings.get(MODULE_ID, "autoNpcCombat");
  if (mode === "off" || !isActiveGM() || !combat?.started || combat.id !== game.combat?.id) return;
  const key = `${combat.round}:${combat.turn}`;
  if (_played.get(combat.id) === key) return;
  _played.set(combat.id, key);
  // The GM can step the tracker while this runs; everything after an await asks again.
  const stillOurs = () => game.combats.has(combat.id) && combat.started && `${combat.round}:${combat.turn}` === key;
  try {
    await beat();
    if (!stillOurs()) return;
    const me = combat.combatant, doc = me?.token, actor = me?.actor, scene = doc?.parent;
    if (actor?.type !== "NPC" || !alive(me) || doc.disposition !== CONST.TOKEN_DISPOSITIONS.HOSTILE) return;
    // Walls are read from the canvas, so only the scene on screen can be played.
    if (!scene || scene.id !== canvas.scene?.id) return;

    const { grid } = scene, { sizeX, sizeY, distance } = grid;
    const rectAt = (d, at = d) => ({ x: at.x, y: at.y, width: d.width * sizeX, height: d.height * sizeY });
    const centre = r => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
    // A player character is an enemy whatever its token says: Foundry's default disposition is
    // Hostile and most PC tokens are left on it. A friendly token (a hireling) is one too.
    const enemies = combat.combatants.filter(c => c.token?.parent === scene && !c.token.hidden && alive(c)
      && (c.actor?.type === "Player" || c.token.disposition === CONST.TOKEN_DISPOSITIONS.FRIENDLY))
      .map(c => ({ doc: c.token, rect: rectAt(c.token) }));
    const target = nearest(rectAt(doc), enemies, sizeX, distance);

    if (target) {
      // Special attacks are named so the line's "and" / "or" groups correctly, then left
      // out: only an NPC Attack has a roll to make.
      const attacks = actor.items.filter(i => i.type === "NPC Attack" || i.type === "NPC Special Attack")
        .map(i => ({ id: i.id, name: i.name, ranges: i.system.ranges, num: i.system.attack?.num ?? 1, rolls: i.type === "NPC Attack" }));
      const routines = attackRoutines(attacks, actor.system.notes)
        .map(r => r.filter(e => e.attack?.rolls).map(e => e.attack)).filter(r => r.length);
      const unseen = blockedBy(scene, doc, "sight");
      const reach = from => (unseen(centre(from), centre(target.rect)) ? null : bestRoutine(routines, gapFeet(from, target.rect, sizeX, distance)));

      let plan = reach(rectAt(doc));
      if (!plan?.full) {
        await walkToward({ doc, scene, target, reach, rectAt, centre });
        if (!stillOurs()) return;
        plan = reach(rectAt(doc));
      }
      if (plan) {
        const dc = target.doc.actor?.system?.attributes?.ac?.value;
        for (const attack of plan.attacks) {
          for (let n = 0; n < attack.num && stillOurs(); n++) {
            await actor.system.rollAttack(attack.id, { skipPrompt: true, targetUuid: target.doc.uuid, ...(dc ? { mainRoll: { dc } } : {}) });
          }
        }
      } else {
        ui.notifications.info(game.i18n.format("SDE.autoNpc.noReach", { name: doc.name, target: target.doc.name }));
      }
    }
    if (mode === "auto" && stillOurs()) {
      await beat();
      if (stillOurs()) await combat.nextTurn();
    }
  } catch (error) {
    console.error(`${MODULE_ID} | auto NPC combat could not play this turn`, error);
  }
}

/** Walk as far toward the target as the creature's move allows, stopping where a whole routine reaches. */
async function walkToward({ doc, scene, target, reach, rectAt, centre }) {
  const { grid } = scene, mine = rectAt(doc);
  const budget = npcMoveToFt(doc.actor.system.move) ?? game.settings.get(MODULE_ID, "combatMovementDefault");
  if (!(budget > 0)) return;
  // ponytail: the route may pass through other creatures' squares (it only
  // refuses to stop on one), which is too generous past an enemy line.
  const path = routeToward({
    from: { x: doc.x, y: doc.y }, slot: { x: target.doc.x, y: target.doc.y }, grid,
    sizeX: mine.width, sizeY: mine.height, bounds: scene.dimensions.sceneRect, blocked: blockedBy(scene, doc, "move"),
  });
  if (!path?.length) return;
  const others = scene.tokens.filter(t => t.id !== doc.id).map(t => rectAt(t));
  const centres = [centre(mine), ...path.map(p => centre(rectAt(doc, p)))];
  const stop = planStop({
    // The grid's own measure, so the scene's diagonal rule charges what the movement budget will.
    costs: path.map((_, i) => grid.measurePath(centres.slice(0, i + 2)).distance),
    budget,
    reaches: i => !!reach(rectAt(doc, path[i]))?.full,
    free: i => !others.some(o => overlaps(rectAt(doc, path[i]), o)),
  });
  if (stop < 0) return;
  const steps = path.slice(0, stop + 1).map(p => ({ x: p.x, y: p.y, elevation: doc.elevation, action: "walk", checkpoint: true }));
  if (await doc.move(steps, { constrainOptions: { ignoreWalls: false, ignoreCost: false } })) await doc.object?.movementAnimationPromise;
}
