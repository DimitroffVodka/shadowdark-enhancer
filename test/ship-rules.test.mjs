import test from "node:test";
import assert from "node:assert/strict";
import {
  shipState, repairQuote, presetUpdate, mountRefusal, siegeState, fireRefusal, reloadRefusal,
  toggleAssembly, afterFire, afterReload, damageFormula, isSiegeAmmo, holdSlots, NEW_SIEGE_FLAG,
} from "../scripts/actors/ship-rules.mjs";

test("shipState: afloat, damaged, sinking before and after the 1d4, sunk", () => {
  assert.equal(shipState({ hp: { value: 10, max: 10 } }).key, "afloat");
  assert.deepEqual(shipState({ hp: { value: 4, max: 10 } }), { key: "damaged", rounds: null, pct: 40 });
  assert.deepEqual(shipState({ hp: { value: 0, max: 10 } }), { key: "sinking", rounds: null, pct: 0 });
  assert.equal(shipState({ hp: { value: 0, max: 10 }, sinking: { active: true, roundsRemaining: 3 } }).rounds, 3);
  assert.equal(shipState({ hp: { value: 0, max: 10 }, sinking: { active: true, roundsRemaining: 0 } }).key, "sunk");
});

test("repairQuote: one week and 1 gp per HP of damage", () => {
  assert.deepEqual(repairQuote({ hp: { value: 50, max: 80 } }), { damage: 30, gp: 30, weeks: 1 });
  assert.deepEqual(repairQuote({ hp: { value: 80, max: 80 } }), { damage: 0, gp: 0, weeks: 0 });
});

test("presetUpdate fills the whole row from an imported boat, HP full", () => {
  const galleon = { cost: 1500, speed: 8, ac: 18, hp: { value: 12, max: 80 }, gearSlots: { max: 500 },
    properties: { crew: true, rowGalley: true, weapons: true } };
  const u = presetUpdate("Galleon", galleon);
  assert.equal(u["system.boatType"], "Galleon");
  assert.equal(u["system.cost"], 1500);
  assert.equal(u["system.speed"], 8);
  assert.equal(u["system.ac"], 18);
  assert.equal(u["system.hp.max"], 80);
  assert.equal(u["system.hp.value"], 80);
  assert.equal(u["system.gearSlots.max"], 500);
  assert.equal(u["system.crew.required"], 4);
  assert.deepEqual(u["system.properties"], { crew: true, fast: false, rowGalley: true, unseaworthy: false, weapons: true });
  assert.equal(presetUpdate("Raft", { properties: { unseaworthy: true } })["system.crew.required"], 0);
  // a full hull stops a running sinking countdown
  assert.equal(u["system.sinking.active"], false);
  assert.equal(u["system.sinking.roundsRemaining"], 0);
  const refit = { hp: { value: u["system.hp.value"], max: u["system.hp.max"] }, sinking: { active: u["system.sinking.active"], roundsRemaining: u["system.sinking.roundsRemaining"] } };
  assert.equal(shipState(refit).key, "afloat");
});

test("mountRefusal: Weapons property, two mounts, trebuchet on galleons only", () => {
  const base = { weapons: true, mounted: 0, boatType: "Sloop", itemName: "Ballista" };
  assert.equal(mountRefusal(base), null);
  assert.equal(mountRefusal({ ...base, weapons: false }), "SDE.ship.refuse.noWeaponsProperty");
  assert.equal(mountRefusal({ ...base, mounted: 2 }), "SDE.ship.refuse.twoMounts");
  assert.equal(mountRefusal({ ...base, itemName: "Trebuchet" }), "SDE.ship.refuse.trebuchet");
  assert.equal(mountRefusal({ ...base, itemName: "Trebuchet", boatType: "Galleon" }), null);
});

test("a weapon mounted before this sheet reads as assembled and loaded", () => {
  const s = siegeState(undefined, null);
  assert.equal(s.assembled, true);
  assert.equal(s.loaded, true);
});

test("assembly: instant out of combat, ten rounds in combat", () => {
  const out = toggleAssembly(NEW_SIEGE_FLAG, null);
  assert.equal(siegeState(out, null).assembled, true);

  const c = { id: "c1", round: 2 };
  const f = toggleAssembly(NEW_SIEGE_FLAG, c);
  let s = siegeState(f, c);
  assert.equal(s.assembled, false);
  assert.equal(s.working, true);
  assert.equal(s.roundsLeft, 10);
  assert.equal(siegeState(f, { id: "c1", round: 11 }).roundsLeft, 1);
  s = siegeState(f, { id: "c1", round: 12 });
  assert.equal(s.assembled, true);
  assert.equal(s.working, false);
  // pressing again mid-assembly changes nothing
  assert.deepEqual(toggleAssembly(f, { id: "c1", round: 5 }), f);
  // dismantling unloads
  assert.equal(toggleAssembly({ assembled: true, loaded: true }, null).loaded, false);
});

test("Fire refuses unassembled, unloaded, without ammunition or operator", () => {
  const ready = siegeState({ assembled: true, loaded: true, operator: "Actor.a" }, null);
  assert.equal(fireRefusal(ready, 3), null);
  assert.equal(fireRefusal(siegeState({ assembled: false, loaded: true, operator: "Actor.a" }, null), 3), "SDE.ship.refuse.notAssembled");
  assert.equal(fireRefusal(siegeState({ assembled: true, loaded: false, operator: "Actor.a" }, null), 3), "SDE.ship.refuse.notLoaded");
  assert.equal(fireRefusal(ready, 0), "SDE.ship.refuse.noAmmo");
  assert.equal(fireRefusal(siegeState({ assembled: true, loaded: true }, null), 3), "SDE.ship.refuse.noOperator");
});

test("fire empties; reload takes the round; it fires on a later round", () => {
  const c = { id: "c1", round: 4 };
  const fired = afterFire({ assembled: true, loaded: true, operator: "Actor.a" }, c);
  assert.equal(fired.loaded, false);
  assert.equal(fireRefusal(siegeState(fired, c), 5), "SDE.ship.refuse.notLoaded");
  assert.equal(reloadRefusal(siegeState(fired, c)), null);

  const reloaded = afterReload(fired, { id: "c1", round: 5 });
  assert.equal(fireRefusal(siegeState(reloaded, { id: "c1", round: 5 }), 5), "SDE.ship.refuse.reloadedThisRound");
  assert.equal(fireRefusal(siegeState(reloaded, { id: "c1", round: 6 }), 5), null);
  assert.equal(reloadRefusal(siegeState(reloaded, null)), "SDE.ship.refuse.alreadyLoaded");
  // out of combat a reload doesn't block firing
  assert.equal(fireRefusal(siegeState(afterReload(fired, null), null), 5), null);
});

test("damageFormula rolls Exploding out with Foundry's explode", () => {
  assert.equal(damageFormula("3d6", true), "3d6x");
  assert.equal(damageFormula("5d6", false), "5d6");
  assert.equal(damageFormula("d8", false), "1d8");
  assert.equal(damageFormula("3d6x", true), "3d6x");
});

test("isSiegeAmmo and holdSlots: ammunition 2 a piece, dismantled weapon 30", () => {
  assert.equal(isSiegeAmmo("Siege Weapon Ammunition"), true);
  assert.equal(isSiegeAmmo("Stones", ["stones"]), true);
  assert.equal(isSiegeAmmo("Arrows"), false);
  const cargo = [{ slots: 3, quantity: 1, ammo: false }, { slots: 1, quantity: 5, ammo: true }];
  assert.equal(holdSlots(cargo, [{ assembled: true }, { assembled: false }]), 3 + 10 + 30);
});
