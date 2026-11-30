/**
 * Shadowdark Enhancer — the Hex Tagger's Legend without its window.
 *
 * The Legend is the one step of a hex map that only a person can do: the map's printed pictures are sorted into cards,
 * and the GM names each card once (forest, mountains, a swamp), after which the classifier works out every hex. It
 * lives in the Hex Tagger, which is also the engine: it reads the map, groups the glyphs, and applies the names. This
 * runs that engine with its window never drawn, and hands back just the cards and the five things a page needs to do
 * with them, so the import wizard can show the cards on its own last page. The window and this share every line that
 * matters: the cards come from `_legendCards`, and Apply is `applyLegend` (hex-tagger-app.mjs).
 */

import { MODULE_ID } from "../shared/module-id.mjs";
import { FIXES_FLAG, decodeFixes, legendReport } from "./tag-corrections.mjs";
import { HEX_FLAG } from "../importer/hex/hex-commit.mjs";
import { sheetAnswers, OTHER } from "./tag-store.mjs";

/** Has the GM named this scene's terrain pictures? Applying the Legend writes down what it was told (recordLegend). */
export const legendNamed = (scene) => !!legendReport(decodeFixes(scene?.getFlag(MODULE_ID, FIXES_FLAG)));

/**
 * Read a hex scene and build its Legend cards, GM only. The scene is taken to the canvas, because the map is read from
 * what is drawn there.
 * @param {{sceneId:string, folder?:string, onProgress?:(text:string)=>void}} args
 *   folder: the book whose keyed hexes belong to this map (hex-prints.mjs), because another book's keyed hexes have
 *   numbers of their own, and a card must not skip a hex it only shares a number with.
 *   onProgress: hears what the engine is doing (reading cells k of n, sorting, classifying), from the first read of the
 *   image to the end of Apply, since there is no window to show it.
 * @returns {Promise<{cards:()=>object[], answer:Function, pick:Function, apply:()=>Promise<boolean>, locate:(num:number|string)=>void, close:()=>void}>}
 *   cards(): what the window draws (idx, size, thumbs, terrainOptions, and for an opened card its picks)
 *   answer(idx, value, other): a card's name; true when the card opened up and wants redrawing
 *   pick(idx, num, value, other): the name of one hex of an opened card
 *   apply(): name every hex from the answers; true when it did (a card still in question, or a refusal, is false)
 *   locate(num): take the map to that hex and pulse it, for this client only (the pictures' double click)
 */
export async function openLegendSession({ sceneId, folder = "", onProgress = null }) {
  const scene = game.scenes.get(sceneId);
  if (!game.user?.isGM || !scene) throw new Error("This map is not here to read.");
  await (await import("./sampler.mjs")).viewLoaded(scene);
  const [{ HexTaggerApp, ALL_CRAWLS, SPLIT, SHEET_SIZE },{ sourceFolderName }] = await Promise.all([import("./hex-tagger-app.mjs"), import("../shared/compendium-suite.mjs")]);
  const app = new HexTaggerApp();
  app._headless = true;
  app._onProgress = onProgress;
  app._loadState();
  // As the window does: tags painted elsewhere meanwhile (brush, overlay, Hex Data) are taken in, so Apply and Confirm
  // never write an old copy back over them.
  const hook = app._hearOutsideTags();
  const stop = () => Hooks.off("updateScene", hook);
  try {
    await app._loadEntries();
    if (folder) app._entries = app._entries.filter((e) => sourceFolderName(e.doc.getFlag(MODULE_ID, HEX_FLAG)?.source) === folder);
    app._entryUuid = app._entries.length ? ALL_CRAWLS : "";
    onProgress?.(game.i18n.localize("SDE.hexMap.progress.image"));
    // As the image flow does: read the map, read its region borders (they finish without asking anything), then the cards.
    if (!(await app._onSample())) throw new Error(app._error || "The map could not be read.");
    await app._onScanRegions();
    await app._onLegend();
    if (!app._legend?.length) throw new Error("The map gave no pictures to name.");
  } catch (err) { stop(); throw err; }
  const text = (value, other) => (value === OTHER ? String(other ?? "").trim() : value);
  return {
    cards: () => app._legendCards(app._state) ?? [],
    answer(idx, value, other = "") {
      if (!app._legend?.[idx]) return false;
      // "These are not all the same" opens the card to answer its hexes one by one, there and then.
      if (value === SPLIT) { app._expandCards([idx]); return true; }
      app._legend[idx].chosen = text(value, other);
      return false;
    },
    pick(idx, num, value, other = "") {
      const card = app._legend?.[idx];
      if (card) (card.picked ??= {})[num] = text(value, other);
    },
    apply: () => app.applyLegend(),
    // After Apply: the hexes the classifier was unsure of, a sheet at a time, riskiest first (the tagger's amber rings).
    doubtfulCount: () => app._doubtful().length,
    reviewNext() { app._sheetDraft = null; app._sheet = app._doubtful(SHEET_SIZE); return app._sheet.length; },
    reviewCards: () => app._sheetCards(app._state),
    // The tagger's own pan-and-pulse, for the review pictures' double click.
    locate: (num) => app._onPingHex(null, { dataset: { num } }),
    reviewAnswer(num, value, other = "") { app._sheetDrafts()[num] = { select: value, other, features: app._state.cells.get(String(num))?.features ?? [] }; },
    // What was not touched is confirmed as it stands: leaving a guess alone is the verdict "this one is right".
    async reviewConfirm() {
      // Another scene on the canvas: nothing is written, and the wizard shows why (terrainReview puts this in T.error).
      if (!(await app._confirmSheet(sheetAnswers(app._sheet, app._sheetDrafts(), app._state.cells)))) throw new Error(game.i18n.localize("SDE.hexMap.notify.sceneChanged"));
    },
    close() { stop(); app._legend = null; app._sheet = []; },
  };
}
