import { attackRoutines } from "./auto-npc-core.mjs";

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
 * Each option is a button: it makes every attack of that routine at the GM's
 * target, as many times as the sheet says, and posts the card of a special
 * attack that has no roll, which is what clicking those rows one by one does.
 *
 * ponytail: the grouping cannot be edited, and the system's NPC sheet only. Mounts and warbands
 * (npc-stat-sheet.mjs) do not get the line; add it to their attacks partial
 * if they need it.
 */
export function registerNpcAttackOptions() {
  Hooks.on("renderActorSheet", (app, html) => inject(app.actor, html?.querySelectorAll ? html : html?.[0]));
}

function inject(actor, root) {
  if (actor?.type !== "NPC" || !root) return;
  const content = root.querySelector('[data-item-type="NPC Attack"]')?.closest(".SD-box")?.querySelector(".content");
  if (!content || content.querySelector(".sde-attack-options")) return;
  const items = actor.items.filter(i => i.type === "NPC Attack" || i.type === "NPC Special Attack")
    // An NPC Attack always rolls; a special attack rolls only when it has a to-hit
    // bonus, the system's own test (its npc-special-attack partial).
    .map(i => ({ id: i.id, name: i.name, num: i.system.attack?.num ?? 1, rolls: i.type === "NPC Attack" || !!i.system.bonuses?.attackBonus }));
  const routines = attackRoutines(items, actor.system.notes);
  if (!routines.length) return;

  // One routine reads as a sentence. A choice is a list, one option a row, so
  // nobody has to parse "a or b or c and d".
  const choice = routines.length > 1;
  const line = document.createElement("div");
  line.className = "sde-attack-options";
  const label = document.createElement("b");
  label.textContent = choice ? game.i18n.localize("SDE.attackOptions.choose") : game.i18n.localize("SDE.attackOptions.label");
  line.append(label);
  const title = name => name.replace(/\b\p{L}/gu, ch => ch.toUpperCase());
  const and = game.i18n.localize("SDE.attackOptions.and");
  for (const routine of routines) {
    const row = document.createElement(choice ? "li" : "span");
    // "1 spell" names nothing on this tab to use, so a row of only that stays plain text.
    if (routine.some(e => e.attack)) {
      const dice = document.createElement("i");
      dice.className = "fas fa-dice-d20";
      row.append(dice, " ");
      row.classList.add("sde-attack-option");   // not the system's "rollable": that one restyles every <i> inside it
      row.dataset.tooltip = game.i18n.localize("SDE.attackOptions.use");
      row.addEventListener("click", () => void useRoutine(actor, routine, root));
    }
    routine.forEach((e, k) => {
      if (k) { const join = document.createElement("i"); join.textContent = and; row.append(" ", join, " "); }
      row.append(`${e.count} ${title(e.name)}`);
    });
    line.append(row);
  }
  // A choice the description never stated: say so, the GM may know better.
  if (routines.length > 1 && routines.some(r => r[0].assumed)) line.dataset.tooltip = game.i18n.localize("SDE.attackOptions.assumed");
  content.prepend(line);
}

/** Make every attack of a routine, in the line's order. Prompts are skipped: the rows below are there for a careful roll. */
async function useRoutine(actor, routine, root) {
  for (const { attack } of routine) {
    if (!attack) continue;
    if (attack.rolls) for (let n = 0; n < attack.num; n++) await actor.system.rollAttack(attack.id, { skipPrompt: true });
    // No roll to make: the sheet's own row posts its card.
    else root.querySelector(`[data-action="display-feature"][data-item-id="${attack.id}"]`)?.click();
  }
}
