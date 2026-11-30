/**
 * Shadowdark Enhancer — a hex map's tags, kept outside any world.
 *
 * The tags live on the map's scene, so every fresh world started with none and the GM tagged the Western Reaches
 * again. Whenever a map's tags change, the active GM writes them to one file per map in the server's Data folder
 * (DIR/<hexMapId>.json). It is outside every world and outside the module, so nothing here ships: the book's terrain
 * table never leaves the GM's own server. When the same map comes into a fresh world, the quick guide asks first
 * whether to use those tags (offerSavedTags), and a yes skips the Legend and the review.
 *
 * Which scene may overwrite the file: one that took its tags from it (LINK_FLAG), or one holding at least as many
 * hexes a person tagged as the file does. A fresh world's classifier pass tags every hex too, so counting all hexes
 * would let it overwrite a corrected map; counting only the GM's own work does not.
 */

import { MODULE_ID } from "../shared/module-id.mjs";
import { replaceModuleFlag } from "../shared/module-flags.mjs";
import { SOURCE_FLAG } from "./tile-sets.mjs";

/** Under Data/assets, beside the shared source PDFs, so one server's worlds all read it. */
export const DIR = "assets/sde-hex-tags";
export const SAVED_VERSION = 1;
/** What makes a map tagged: the tags, the Legend and corrections, the region scan, the keyed art. Fog is play, not tags. */
export const SAVED_FLAGS = ["hexTags", "hexTagFixes", "hexRegions", "hexArt"];
/** On a scene that took its tags from the file: from then on its edits are what the file should hold. */
export const LINK_FLAG = "hexTagsSaved";
const MAP_FLAG = "hexMapId";
const WAIT_MS = 2000;

const own = (scene) => scene?.flags?.[MODULE_ID] ?? {};

/** Hexes a person tagged (not the classifier's "auto" guesses). */
export function workedCount(tagsFlag) {
  return Object.values(tagsFlag?.cells ?? {}).filter((raw) => !/\|auto\b/.test(String(raw))).length;
}

/** Enough of the scene to tell whether a saved file's hex numbers land on the same hexes. */
export const sceneShape = (scene) => ({ width: scene.width, height: scene.height, gridSize: scene.grid?.size, gridType: scene.grid?.type });

/** The file for one map's print. */
export function savedPayload(scene, { world = "", now = new Date() } = {}) {
  const flags = Object.fromEntries(SAVED_FLAGS.filter((k) => own(scene)[k] != null).map((k) => [k, own(scene)[k]]));
  return {
    version: SAVED_VERSION, mapId: own(scene)[MAP_FLAG], savedAt: now.toISOString(), world, scene: scene.name,
    hexes: Object.keys(flags.hexTags?.cells ?? {}).length, worked: workedCount(flags.hexTags), shape: sceneShape(scene), flags,
  };
}

/** May this scene's tags replace the saved file? */
export function shouldSave(scene, saved) {
  const tags = own(scene).hexTags;
  if (!own(scene)[MAP_FLAG] || !Object.keys(tags?.cells ?? {}).length) return false;
  if (!saved || own(scene)[LINK_FLAG]) return true;
  return workedCount(tags) >= (saved.worked ?? 0);
}

/** Does a saved file fit this scene: same map, same grid, and something to give? */
export function fitsScene(saved, scene) {
  if (saved?.version !== SAVED_VERSION || saved.mapId !== own(scene)[MAP_FLAG] || !saved.flags?.hexTags) return false;
  const now = sceneShape(scene);
  return Object.keys(now).every((k) => saved.shape?.[k] === now[k]);
}

/** The print a drawn or baked copy shares its tags with; the copies have no Legend of their own. */
const printOf = (scene) => game.scenes.get(own(scene)[SOURCE_FLAG]) ?? scene;
const fileOf = (mapId) => `${DIR}/${mapId}.json`;

/** The saved file for a map, or null. */
export async function readSaved(mapId) {
  if (!mapId) return null;
  try {
    const res = await fetch(foundry.utils.getRoute(fileOf(mapId)), { cache: "no-store" });
    return res.ok ? await res.json() : null;
  } catch (_e) { return null; }
}

async function writeSaved(scene) {
  const mapId = own(scene)[MAP_FLAG];
  if (!shouldSave(scene, await readSaved(mapId))) return;
  const FP = foundry.applications.apps.FilePicker.implementation;
  try { await FP.createDirectory("data", DIR); } catch (_e) { /* already there */ }
  const file = new File([JSON.stringify(savedPayload(scene, { world: game.world.id }))], `${mapId}.json`, { type: "application/json" });
  // upload resolves without a path, rather than throwing, when the server refuses.
  const res = await FP.upload("data", DIR, file, {}, { notify: false });
  if (!res?.path) console.warn(`${MODULE_ID} | could not save the hex tags of ${scene.name} to ${fileOf(mapId)}`);
}

const pending = new Map();
/** Save a map's print a moment after its last tag write, so a run of edits is one file write. */
export function scheduleSave(scene) {
  const print = printOf(scene);
  if (!game.user?.isGM || !game.users.activeGM?.isSelf || !own(print)[MAP_FLAG]) return;
  clearTimeout(pending.get(print.id));
  pending.set(print.id, setTimeout(() => {
    pending.delete(print.id);
    writeSaved(print).catch((err) => console.warn(`${MODULE_ID} | saving hex tags failed`, err));
  }, WAIT_MS));
}

/**
 * Before the quick guide's terrain step: for each map that has a saved file fitting it, ask whether to use it.
 * @param {{scene:Scene, title:string}[]} rows
 * @returns {Promise<Set<string>>} the scene ids that took saved tags
 */
export async function offerSavedTags(rows) {
  const taken = new Set();
  for (const row of rows) {
    const { scene } = row;
    const saved = scene && await readSaved(own(scene)[MAP_FLAG]);
    if (!fitsScene(saved, scene)) continue;
    const t = (key, data = {}) => game.i18n.format(key, data);
    const yes = await foundry.applications.api.DialogV2.confirm({
      classes: ["sde-ui", "sde-dialog"],
      window: { title: t("SDE.hexMap.savedTags.title"), icon: "fas fa-map" },
      content: `<p>${foundry.utils.escapeHTML(t("SDE.hexMap.savedTags.body", {
        title: row.title, n: saved.hexes, date: new Date(saved.savedAt).toLocaleDateString(), world: saved.world || "?",
      }))}</p>`,
      yes: { label: t("SDE.hexMap.savedTags.yes"), default: true },
      no: { label: t("SDE.hexMap.savedTags.no") },
      rejectClose: false,
    }).catch(() => false);
    if (!yes) continue;
    // One write: every saved flag replaced whole, and the link that lets this scene's later edits save.
    const [first, ...rest] = Object.entries(saved.flags);
    const extra = Object.fromEntries([...rest.map(([k, v]) => [`flags.${MODULE_ID}.${k}`, _replace(v)]), [`flags.${MODULE_ID}.${LINK_FLAG}`, saved.savedAt]]);
    await replaceModuleFlag(scene, first[0], first[1], extra);
    taken.add(scene.id);
    ui.notifications?.info(t("SDE.hexMap.savedTags.restored", { title: row.title, n: saved.hexes }));
  }
  return taken;
}

/** Init: save on every tag write; and once at ready, so a world tagged before this existed fills the file. */
export function registerSavedTags() {
  Hooks.on("updateScene", (scene, changed) => {
    const touched = changed.flags?.[MODULE_ID] ?? {};
    // A replaced or deleted flag still shows under its plain key (an operator there, not the value).
    if (SAVED_FLAGS.some((k) => k in touched)) scheduleSave(scene);
  });
  Hooks.once("ready", () => {
    // Not a linked scene: it saves on its edits, and opening an older world must not put its tags over newer ones.
    for (const scene of game.scenes) if (own(scene)[MAP_FLAG] && !own(scene)[SOURCE_FLAG] && !own(scene)[LINK_FLAG]) scheduleSave(scene);
  });
}
