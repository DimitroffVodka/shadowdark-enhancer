// The Boat (ship) sheet (ApplicationV2 at runtime) at its busiest: a damaged galleon with captain, gunners, crew, two
// siege weapons in different states, ammunition and a dismantled weapon in the hold, and a crew shortage.
//   state: <tab> = overview | occupants | inventory | weapons | description;
//   "sinking" = the overview while sinking in a fight (counts down by itself), "sinking-manual" = outside one (Next round);
//   "fight" = the weapons tab in combat, ready to Move on the captain's turn; "fight-blocked" = not the captain's
//   turn; "fight-moved" = moved this round, so the siege weapons can't fire

const TABS = ["overview", "occupants", "inventory", "weapons", "description"];
const EXTRA = ["sinking", "sinking-manual", "fight", "fight-blocked", "fight-moved"];
const FIGHT = {
  fight: { moved: false, feet: 30, moveBlocked: "" },
  "fight-blocked": { moved: false, feet: 30, moveBlocked: "The Sea Wanderer moves on its captain's turn (PGWR p.118)." },
  "fight-moved": { moved: true, feet: 30, moveBlocked: "The Sea Wanderer already moved this round." },
};
const person = (name, sub, role, hp, ac, lvl, a) => ({ uuid: "Actor." + name, id: name, name, img: "/icons/svg/mystery-man.svg", role, isCaptain: role === "captain", isGunner: role === "gunner", isCrew: role === "crew", isNPC: false, subtitle: sub, hp: { value: hp, max: hp }, ac, level: lvl, abilities: a });
const ab = { str: "+2", dex: "+1", con: "+2", int: "+0", wis: "+0", cha: "-1" };
const occupants = [person("Brenna Ashdown the Younger", "Fighter", "captain", 14, 15, 3, ab), person("Tamsin", "Thief", "gunner", 6, 12, 2, ab), person("Old Harl", "Sailor", "crew", 5, 10, 1, ab), person("Wick", "Priest", "", 9, 13, 2, ab), { uuid: "Actor.gone", broken: true, name: "(missing actor)" }];
const ops = (sel) => occupants.filter((o) => !o.broken).map((o) => ({ value: o.uuid, label: o.isGunner ? `${o.name} (Gunner)` : o.name, selected: o.uuid === sel }));
const NAMES = ["Canoe", "Galleon", "Junk", "Longboat", "Raft", "Rowboat", "Sailboat", "Sloop"];

const build = (state) => {
  const sinking = state.startsWith("sinking");
  const fight = FIGHT[state] ?? null;
  const tab = TABS.includes(state) ? state : fight ? "weapons" : "overview";
  return {
    context: {
      document: { name: "The Sea Wanderer", img: "/icons/svg/mystery-man.svg" }, editable: true, occupantLabel: "Passengers & Crew",
      tab: Object.fromEntries(TABS.map((t) => [t, t === tab])),
      typeOptions: NAMES.map((n) => ({ value: n, label: n, selected: n === "Galleon" })), noType: false, needsImport: false,
      system: { boatType: "Galleon", hp: { value: sinking ? 0 : 52, max: 80 }, ac: 18, speed: 8, cost: 1500, gearSlots: { max: 500 }, crew: { required: 4, current: 0 }, properties: { crew: true, fast: false, rowGalley: true, unseaworthy: false, weapons: true }, propertiesNote: "", sinking: { active: sinking, roundsRemaining: 3 }, notes: "Bought in Port Vale." },
      derived: { combatSpeedFeet: 80, capacity: 80, crewAboard: 3, crewShort: true },
      ship: sinking ? { key: "sinking", rounds: 3, pct: 0, label: "Sinking", chip: "bad", bar: "bad", noRoll: false } : { key: "damaged", rounds: null, pct: 65, label: "Damaged", chip: "warn", bar: "warn", noRoll: false },
      repair: sinking ? { damage: 80, gp: 80, weeks: 1 } : { damage: 28, gp: 28, weeks: 1 },
      propChips: [{ label: "Crew (4+ trained)" }, { label: "Row Galley" }, { label: "Weapons" }],
      occupantCount: occupants.length, occupants, captain: occupants[0], gunners: [occupants[1]], passengerRoom: 75, overCapacity: false,
      ammo: { count: 9, name: "Siege Weapon Ammunition" }, canMount: true, emptyMounts: [], siegeSlots: 30,
      fight, sinkingAuto: state === "sinking",
      weapons: [
        { id: "w1", name: "Ballista", img: "/icons/svg/sword.svg", damage: "3d6", exploding: true, blast: false, assembled: true, working: false, roundsLeft: 0, workingLabel: "", loaded: true, reloadedThisRound: false, operators: ops("Actor.Tamsin"), hasOperator: true, fireBlocked: fight?.moved ? "Ballista can't fire: the ship moved this round (PGWR p.118)." : "", reloadBlocked: "Ballista is already loaded." },
        { id: "w2", name: "Trebuchet", img: "/icons/svg/sword.svg", damage: "5d6", exploding: true, blast: true, assembled: false, working: true, roundsLeft: 7, workingLabel: "Assembling: 7 rounds left", loaded: false, reloadedThisRound: false, operators: ops(""), hasOperator: false, fireBlocked: "Trebuchet isn't assembled.", reloadBlocked: "Trebuchet isn't assembled." },
      ],
      weaponCount: 2,
      items: [["Siege Weapon Ammunition", 9, 18, true], ["Barrels of salt pork", 12, 6], ["Spare sail", 1, 2], ["Grapnel and 100' rope", 2, 1]].map(([name, quantity, slots, ammo], i) => ({ id: "i" + i, name, img: "/icons/svg/item-bag.svg", quantity, slots, ammo: !!ammo })),
      dismantled: [{ name: "Trebuchet", img: "/icons/svg/sword.svg" }],
      slotInfo: { used: 57, max: 500, over: false, pct: 11 },
    },
    toolbar: `<span>State:</span>${[...TABS, ...EXTRA].map((t) => `<button data-action="changeTab" data-tab="${t}">${t}</button>`).join("")}`,
  };
};
export default {
  previewHeight: 820, title: "The Sea Wanderer", icon: "fa-solid fa-sailboat", classes: ["shadowdark", "sheet", "shadowdark-enhancer", "sde-ui", "sde-vehicle-sheet", "sde-ship"],
  width: 640, height: 760, resizable: true, template: "templates/actors/boat-sheet.hbs", initial: "overview", build,
  actions: { changeTab: { state: "{tab}" } },
};
