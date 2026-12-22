/**
 * Taking Dying or Dead off a character by hand (a token HUD, the sheet) ends it.
 * The badge reads the dying flag and Skip Defeated reads the combatant's mark,
 * so removing only the status used to leave a character that could not be
 * un-dyinged and whose turns were skipped.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { MODULE_ID } from "../scripts/shared/module-id.mjs";

const GM = { id: "gm1", isGM: true, active: true };
const hooks = {};
globalThis.Hooks = { on(name, fn) { (hooks[name] ??= []).push(fn); } };
globalThis.CONFIG = { statusEffects: [], queries: {}, Combat: { documentClass: class { async _onStartTurn() {} } } };
globalThis.game = {
  user: GM, userId: GM.id, users: Object.assign([GM], { activeGM: GM }), combats: [],
  modules: { get: () => null }, settings: { get: () => false }, i18n: { localize: (k) => k, format: (k) => k },
};

const { claimGmTab } = await import("../scripts/shared/gm-relay.mjs");
const { init } = await import("../scripts/dying/dying.mjs");
claimGmTab(GM.id, "b1", { request: async (name, options, callback) => (callback ?? options)({ name }) });
init();

const flush = async () => { for (let i = 0; i < 20; i++) await new Promise(setImmediate); };
const removed = (actor, id) => { for (const fn of hooks.deleteActiveEffect ?? []) fn({ parent: actor, statuses: new Set([id]) }); };

function pc({ dying = null, statuses = [], type = "Player" } = {}) {
  const actor = {
    id: "aria", uuid: `Actor.${Math.random()}`, name: "Aria", type, statuses: new Set(statuses),
    flags: { [MODULE_ID]: dying ? { dying } : {} },
    async unsetFlag(scope, key) { delete this.flags[scope][key]; },
    async toggleStatusEffect(id, { active }) {
      if (active) this.statuses.add(id);
      else if (this.statuses.delete(id)) removed(this, id); // as Foundry does, for our own removals too
    },
  };
  const combatant = { actorId: actor.id, defeated: true, async update(data) { Object.assign(this, data); } };
  globalThis.game.combats = [{ combatants: [combatant] }];
  return { actor, combatant };
}
const DYING = { timer: 2, stable: false, conscious: false, tick: null };

test("Dying taken off by hand clears the badge's flag, unconscious and the defeated mark", async () => {
  const { actor, combatant } = pc({ dying: DYING, statuses: ["sde-dying", "unconscious"] });
  await actor.toggleStatusEffect("sde-dying", { active: false });
  await flush();
  assert.equal(actor.flags[MODULE_ID].dying, undefined);
  assert.deepEqual([...actor.statuses], []);
  assert.equal(combatant.defeated, false, "its turns are no longer skipped");
});

test("Dead taken off by hand clears what death left behind", async () => {
  const { actor, combatant } = pc({ statuses: ["dead", "unconscious"] });
  await actor.toggleStatusEffect("dead", { active: false });
  await flush();
  assert.deepEqual([...actor.statuses], []);
  assert.equal(combatant.defeated, false);
});

test("the module's own removals are left alone: stabilizing keeps the stable flag, dying of it keeps the dead", async () => {
  const stable = pc({ dying: { ...DYING, timer: null, stable: true }, statuses: ["sde-dying", "unconscious"] });
  await stable.actor.toggleStatusEffect("sde-dying", { active: false });
  await flush();
  assert.equal(stable.actor.flags[MODULE_ID].dying.stable, true);
  assert.equal(stable.combatant.defeated, true);

  const dead = pc({ statuses: ["sde-dying", "unconscious", "dead"] });
  await dead.actor.toggleStatusEffect("sde-dying", { active: false });
  await flush();
  assert.equal(dead.combatant.defeated, true);
});

test("other statuses, and a monster's Dead, are not its business", async () => {
  const awake = pc({ dying: DYING, statuses: ["sde-dying", "unconscious"] });
  await awake.actor.toggleStatusEffect("unconscious", { active: false });
  await flush();
  assert.equal(awake.actor.flags[MODULE_ID].dying, DYING, "conscious while dying");

  const goblin = pc({ type: "NPC", statuses: ["dead"] });
  await goblin.actor.toggleStatusEffect("dead", { active: false });
  await flush();
  assert.equal(goblin.combatant.defeated, true);
});
