import { attackRoutines, routineTally } from "./auto-npc-core.mjs";

/**
 * The monster's attack options, in the book's words, at the top of the Attacks
 * box on the system's NPC sheet: "Each turn: 2 Claw and 1 Bite", or, for a
 * choice, "Each turn, one of:" with an option on each row.
 *
 * The sheet lists every attack as its own line with its own count, and nothing
 * on it says which go together and which are a choice. That lives only in the
 * ATK line of the description (see attackRoutines), which is also what a
 * monster playing its own turn follows, so the line shown is the line played.
 *
 * Each attack named is a button for ONE swing: it rolls like the row below it
 * (shift skips the prompt), or posts the card of a special attack that has no
 * roll. The panel keeps the tally: "2 Claw" reads "1 Claw" after a swing and
 * is struck out when spent, and once one option of a choice is started the
 * others are dimmed. Nothing is locked; a spent attack still rolls. It counts
 * only while the monster is in a started combat; outside one the buttons just roll.
 *
 * ponytail: the tally is this browser tab's memory. It is not shared with a
 * second GM and a reload forgets it; move it to an actor flag if that matters.
 * ponytail: the grouping cannot be edited, and the system's NPC sheet only.
 * Mounts and warbands (npc-stat-sheet.mjs) do not get the panel.
 */

// Actor uuid -> (item id -> swings made this turn). An unlinked token's actor has its own uuid.
const _used = new Map();
const usedOf = actor => attack => _used.get(actor.uuid)?.get(attack.id) ?? 0;

const npcSheets = () => Object.values(ui.windows).filter(app => app.actor?.type === "NPC");
const rootOf = app => app.element?.[0] ?? app.element;

export function registerNpcAttackOptions() {
  Hooks.on("renderActorSheet", (app, html) => inject(app.actor, html?.querySelectorAll ? html : html?.[0]));
  // A new turn is a clean slate for everyone: whoever is up next has made no attacks yet.
  const newTurn = () => {
    if (!_used.size) return;
    _used.clear();
    for (const app of npcSheets()) inject(app.actor, rootOf(app));
  };
  Hooks.on("updateCombat", (combat, changes) => { if (changes.round !== undefined || changes.turn !== undefined) newTurn(); });
  Hooks.on("deleteCombat", newTurn);
}

// Turns only exist while the tracker runs, so that is the only time there is anything to count.
const inCombat = actor => game.combats.some(c => c.started && c.combatants.some(k => k.actor?.uuid === actor.uuid));

function inject(actor, root) {
  if (actor?.type !== "NPC" || !root) return;
  const content = root.querySelector('[data-item-type="NPC Attack"]')?.closest(".SD-box")?.querySelector(".content");
  if (!content) return;
  content.querySelector(".sde-attack-options")?.remove();
  const items = actor.items.filter(i => i.type === "NPC Attack" || i.type === "NPC Special Attack")
    // An NPC Attack always rolls; a special attack rolls only when it has a to-hit
    // bonus, the system's own test (its npc-special-attack partial).
    .map(i => ({ id: i.id, name: i.name, num: i.system.attack?.num ?? 1, rolls: i.type === "NPC Attack" || !!i.system.bonuses?.attackBonus }));
  const routines = attackRoutines(items, actor.system.notes);
  if (!routines.length) return;

  // One routine reads as a sentence. A choice is a list, one option a row, so
  // nobody has to parse "a or b or c and d".
  const choice = routines.length > 1;
  const panel = document.createElement("div");
  panel.className = "sde-attack-options";
  const label = document.createElement("b");
  label.textContent = choice ? game.i18n.localize("SDE.attackOptions.choose") : game.i18n.localize("SDE.attackOptions.label");
  panel.append(label);
  if (_used.has(actor.uuid)) {
    // For a misclick, or a swing that should not have counted.
    const reset = document.createElement("a");
    reset.className = "sde-attack-options-reset fas fa-rotate-left";
    reset.dataset.tooltip = game.i18n.localize("SDE.attackOptions.reset");
    reset.addEventListener("click", () => { _used.delete(actor.uuid); inject(actor, root); });
    panel.append(reset);
  }
  const title = name => name.replace(/\b\p{L}/gu, ch => ch.toUpperCase());
  const and = game.i18n.localize("SDE.attackOptions.and");
  for (const routine of routineTally(routines, usedOf(actor))) {
    const row = document.createElement(choice ? "li" : "span");
    row.classList.toggle("sde-attack-passed", routine.passed);
    routine.entries.forEach((e, k) => {
      if (k) { const join = document.createElement("i"); join.textContent = and; row.append(" ", join, " "); }
      // "1 spell" names nothing on this tab to use, so it stays plain text.
      const entry = document.createElement(e.attack ? "a" : "span");
      entry.textContent = `${e.done ? e.count : e.left ?? e.count} ${title(e.name)}`;
      entry.classList.toggle("sde-attack-done", e.done);
      if (e.attack) {
        entry.classList.add("sde-attack-option");
        entry.dataset.tooltip = game.i18n.localize(e.attack.rolls ? "SDE.attackOptions.roll" : "SDE.attackOptions.show");
        entry.addEventListener("click", event => void swing(actor, e.attack, root, event.shiftKey));
      }
      row.append(entry);
    });
    panel.append(row);
  }
  // A choice the description never stated: say so, the GM may know better.
  if (choice && routines.some(r => r[0].assumed)) label.dataset.tooltip = game.i18n.localize("SDE.attackOptions.assumed");
  content.prepend(panel);
}

/** One swing of one attack, then the tally. A roll the GM cancels is not a swing. */
async function swing(actor, attack, root, skipPrompt) {
  if (attack.rolls) {
    if (await actor.system.rollAttack(attack.id, { skipPrompt }) === false) return;
  // No roll to make: the sheet's own row posts its card.
  } else root.querySelector(`[data-action="display-feature"][data-item-id="${attack.id}"]`)?.click();
  if (!inCombat(actor)) return;
  if (!_used.has(actor.uuid)) _used.set(actor.uuid, new Map());
  _used.get(actor.uuid).set(attack.id, usedOf(actor)(attack) + 1);
  // The same actor can be open in more than one window; none of them re-render for this.
  for (const app of npcSheets()) if (app.actor?.uuid === actor.uuid) inject(actor, rootOf(app));
}
