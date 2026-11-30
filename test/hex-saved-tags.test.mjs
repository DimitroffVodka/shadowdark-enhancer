import test from "node:test";
import assert from "node:assert/strict";
import { workedCount, savedPayload, shouldSave, fitsScene, LINK_FLAG } from "../scripts/hex-map/saved-tags.mjs";

const MOD = "shadowdark-enhancer";
const scene = (flags = {}, shape = {}) => ({
  name: "Western Reaches hex map (A0)", width: 9933, height: 14043, grid: { size: 100, type: 3 }, ...shape,
  flags: { [MOD]: { hexMapId: "hex-wr", ...flags } },
});
const tags = (cells) => ({ version: 1, origin: { i: 0, j: 0 }, cells });

test("only hexes a person tagged count as work, not the classifier's guesses", () => {
  assert.equal(workedCount(tags({ 101: "forest|gm", 102: "lake|auto:0.91", 103: "hills;path|auto:0.40?", 104: "swamp|sdx" })), 2);
  assert.equal(workedCount(null), 0);
});

test("the saved file carries the tagging flags and the scene's shape, not play state", () => {
  const s = scene({ hexTags: tags({ 101: "forest|gm" }), hexTagFixes: { legend: 1 }, hexFog: { revealed: [1] }, hexRecords: {} });
  const p = savedPayload(s, { world: "fresh-wr", now: new Date("2026-11-29T12:00:00Z") });
  assert.deepEqual(Object.keys(p.flags).sort(), ["hexTagFixes", "hexTags"]);
  assert.equal(p.mapId, "hex-wr");
  assert.equal(p.hexes, 1);
  assert.equal(p.worked, 1);
  assert.deepEqual(p.shape, { width: 9933, height: 14043, gridSize: 100, gridType: 3 });
});

test("a fresh world's classifier pass never overwrites a corrected map", () => {
  const saved = { worked: 4768 };
  const all = Object.fromEntries(Array.from({ length: 4768 }, (_, i) => [i + 101, "forest|auto:0.9"]));
  assert.equal(shouldSave(scene({ hexTags: tags(all) }), saved), false, "4768 guesses are not 4768 answers");
  assert.equal(shouldSave(scene({ hexTags: tags({ 101: "forest|gm" }) }), saved), false);
  // Once it took the file's tags, its edits are the file.
  assert.equal(shouldSave(scene({ hexTags: tags({ 101: "forest|gm" }), [LINK_FLAG]: "x" }), saved), true);
  // A world that caught up with the file may replace it.
  assert.equal(shouldSave(scene({ hexTags: tags({ 101: "forest|gm", 102: "lake|gm" }) }), { worked: 2 }), true);
  // Nothing saved yet: the first tagged world writes it; an untagged or unmapped scene never does.
  assert.equal(shouldSave(scene({ hexTags: tags({ 101: "forest|auto:0.5" }) }), null), true);
  assert.equal(shouldSave(scene({ hexTags: tags({}) }), null), false);
  assert.equal(shouldSave({ flags: { [MOD]: { hexTags: tags({ 101: "forest|gm" }) } } }, null), false);
});

test("a saved file is offered only to the same map on the same grid", () => {
  const saved = savedPayload(scene({ hexTags: tags({ 101: "forest|gm" }) }));
  assert.equal(fitsScene(saved, scene()), true);
  assert.equal(fitsScene(saved, scene({}, { grid: { size: 150, type: 3 } })), false, "another grid size puts the numbers elsewhere");
  assert.equal(fitsScene(saved, scene({ hexMapId: "hex-cs1" })), false);
  assert.equal(fitsScene({ ...saved, version: 2 }, scene()), false);
  assert.equal(fitsScene(null, scene()), false);
});
