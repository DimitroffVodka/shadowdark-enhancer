import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

// Every stylesheet in styles/ loads: listed in module.json, or @imported by one that is.
// A merge once dropped styles/ship-sheet.css from module.json and every ship sheet tab showed at once.
test("every stylesheet in styles/ is loaded by module.json or an @import", () => {
  const listed = JSON.parse(readFileSync("module.json", "utf8")).styles.map((s) => s.src.replace(/^styles\//, ""));
  const imported = listed.flatMap((f) => [...readFileSync(`styles/${f}`, "utf8").matchAll(/@import\s+url\(["']?\.\/([^"')]+)/g)].map((m) => m[1]));
  const loaded = new Set([...listed, ...imported]);
  const missing = readdirSync("styles").filter((f) => f.endsWith(".css") && !loaded.has(f));
  assert.deepEqual(missing, []);
});
