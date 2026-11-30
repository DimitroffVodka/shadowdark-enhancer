import test from "node:test";
import assert from "node:assert/strict";
import { viewLoaded } from "../scripts/hex-map/sampler.mjs";

// A canvas that refuses to switch while loading, as Scene#view does, and finishes loading after a few polls.
function fakeCanvas({ loadingPolls = 0, current = null } = {}) {
  let polls = loadingPolls;
  const canvas = { scene: current, get loading() { return polls-- > 0; } };
  const scene = (id) => ({ id, async view() { if (canvas.loading) return; canvas.scene = this; } });
  return { canvas, scene };
}

test("waits out a load still running before switching, instead of being refused", async () => {
  const { canvas, scene } = fakeCanvas({ loadingPolls: 3, current: { id: "old" } });
  const a0 = scene("a0");
  assert.equal(await viewLoaded(a0, { canvasRef: canvas, stepMs: 1 }), true);
  assert.equal(canvas.scene.id, "a0");
});

test("a map already on the canvas is not drawn again", async () => {
  const { canvas, scene } = fakeCanvas();
  const a0 = scene("a0");
  canvas.scene = a0;
  let views = 0;
  a0.view = async () => { views += 1; };
  assert.equal(await viewLoaded(a0, { canvasRef: canvas, stepMs: 1 }), true);
  assert.equal(views, 0);
});

test("says so when the canvas never shows the map", async () => {
  const { canvas, scene } = fakeCanvas({ loadingPolls: 1e9, current: { id: "old" } });
  assert.equal(await viewLoaded(scene("a0"), { canvasRef: canvas, waitMs: 20, stepMs: 1 }), false);
});
