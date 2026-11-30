/**
 * Shadowdark Enhancer — the import wizard's window.
 *
 * A thin ApplicationV2 around WizardController: it draws what the controller describes, hands every click
 * and file drop back to it, and supplies the parts that need Foundry (uploads, the PDF reader, the hub's
 * batch import, scene building). The page flow and every decision live in wizard-core / -check / -controller
 * / -run, which Node tests; this file only joins them to the game.
 */
import { MODULE_ID } from "../../shared/module-id.mjs";
import { WizardController, ACTIONS } from "./wizard-controller.mjs";
import { startUpdate, filesOfHex, HEX_MAPS } from "./wizard-core.mjs";
import { hexPrint } from "../../hex-map/hex-prints.mjs";
import { runWizardImport } from "./wizard-run.mjs";
import { wireFiles, wireLegend, openPicker, actionData } from "./wizard-dom.mjs";
import { useSessionPdf, sessionPdfPath, onTheForge, FORGE_UPLOAD_LIMIT_MB } from "../session-pdf.mjs";
import { resolveSourcePdf, uploadSourcePdf, findLibraryJournal, listSourcePdfs } from "../source-pdf-registry.mjs";
import { extractPdfText, releaseLocalPdfs } from "../pdf-text-extract.mjs";
import { L as t } from "../../shared/i18n.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** One click handler per template action; "choose" opens the file dialog itself, "pick" arrives from a drop or the dialog. */
const act = (name) => function onAction(_event, target) { return this.ctl.dispatch(name, actionData(target)); };
const ACTION_MAP = {
  ...Object.fromEntries(ACTIONS.filter((a) => a !== "choose").map((a) => [a, act(a)])),
  choose(_event, target) { openPicker(target); },
};

/** The world setting a finished run writes: { at, version, books }. */
const RUN_SETTING = "importerWizardRun";

/**
 * Does this world still need its first import? Not when a wizard run has finished here, and not when a book
 * is linked (a hub import, or a kept upload). A world with neither has nothing to open the advanced importer
 * on, so the wizard is the front door; the advanced importer stays one link away.
 */
export const wizardFirst = () => !game.settings.get(MODULE_ID, RUN_SETTING)?.at
  && !findLibraryJournal()?.pages.some((p) => p.type === "pdf");

/**
 * Does this hex map, now in the world, still have its terrain to name? The Western Reaches A0 is made playable first,
 * quietly, as the guide always did for it: Make this map playable runs only what the map lacks (the numbering, terrain
 * and borders copied from another A0, the book's keyed hexes); its answer says whether the Legend is still to do.
 * Any other map: whether its Legend was ever applied.
 */
export async function terrainToName(mapId, sceneId) {
  const scene = game.scenes.get(sceneId);
  if (!scene) return false;
  if (mapId === "hex-wr") {
    await (await import("../../hex-map/sampler.mjs")).viewLoaded(scene);   // the A0's own "make it playable?" question stays quiet while this window is open (a0-prompt.mjs)
    const made = await (await import("../../hex-map/hex-tagger-app.mjs")).HexTaggerApp.makePlayable({ quiet: true });
    if (made) return made.legend;
    // It could not run (the picture never reached the canvas): the Terrain page still comes, rather than nothing.
  }
  const { legendNamed } = await import("../../hex-map/hex-legend-session.mjs");
  return !legendNamed(scene);
}

/**
 * The Terrain page answer for a hex map the guide's run placed in the world. Only a map this run brought in is made
 * playable: one that was already here is the GM's, and is only asked whether its Legend was ever applied (as before #541).
 * @param {string} mapId
 * @param {{status:string, sceneId?:string}} made  buildHexAdventure's answer
 * @returns {Promise<boolean>}
 */
export async function runMapLegend(mapId, made) {
  if (!made.sceneId || made.status === "packed") return false;
  const scene = game.scenes.get(made.sceneId);
  if (made.status === "ready") {
    // Tags saved from another world on this server are offered first, as offerTerrainGuide does for Import and Load.
    const title = HEX_MAPS.find((h) => h.id === mapId)?.title ?? scene?.name;
    if (scene) await (await import("../../hex-map/saved-tags.mjs")).offerSavedTags([{ scene, title }]);
    return terrainToName(mapId, made.sceneId);
  }
  const { legendNamed } = await import("../../hex-map/hex-legend-session.mjs");
  return !!scene && !legendNamed(scene);
}

/**
 * A hex map just came into the world (the Adventures compendium's Import, or Load in Maps for this world): offer the
 * quick guide's terrain step for it, instead of leaving the GM to find the Hex Tagger. A map already named is not asked about.
 * @param {Scene[]} scenes  the scenes the import created
 * @returns {Promise<boolean>} whether the GM took it
 */
export async function offerTerrainGuide(scenes) {
  if (!game.user?.isGM) return false;
  const [{ HEXMAP_FLAG }, { legendNamed }] = await Promise.all([import("../../hex-map/hex-map-flow.mjs"), import("../../hex-map/hex-legend-session.mjs")]);
  const found = scenes.flatMap((scene) => {
    const hex = HEX_MAPS.find((h) => h.id === scene?.getFlag(MODULE_ID, HEXMAP_FLAG));
    return hex && !legendNamed(scene) ? [{ id: hex.id, title: hex.title, sceneId: scene.id, pinned: scene.notes?.size ?? 0 }] : [];
  });
  // Tags saved from another world on this server come first. A map that took them skips the guide once they named its Legend.
  const sceneOf = (r) => scenes.find((s) => s.id === r.sceneId);
  const taken = found.length ? await (await import("../../hex-map/saved-tags.mjs")).offerSavedTags(found.map((r) => ({ ...r, scene: sceneOf(r) }))) : new Set();
  const rows = found.filter((r) => !taken.has(r.sceneId) || !legendNamed(sceneOf(r)));
  if (!rows.length) return taken.size > 0;
  if (ImportWizardApp._instance) return !!(await ImportWizardApp.openTerrain(rows));   // says the guide is busy instead of asking first
  const yes = await foundry.applications.api.DialogV2.confirm({
    classes: ["sde-ui", "sde-dialog"],
    window: { title: t("SDE.importer.wizard.terrainOffer.title"), icon: "fas fa-map" },
    content: `<p>${t("SDE.importer.wizard.terrainOffer.body", { title: rows.map((r) => r.title).join(", ") })}</p>`,
    yes: { label: t("SDE.importer.wizard.terrainOffer.yes"), default: true },
    no: { label: t("SDE.importer.wizard.terrainOffer.no") },
    rejectClose: false,
  }).catch(() => false);
  if (yes) await ImportWizardApp.openTerrain(rows);
  return !!yes;
}

/** Remember that this world has imported: when, with which module version, and from which books. */
async function recordRun(books) {
  const before = game.settings.get(MODULE_ID, RUN_SETTING) ?? {};
  await game.settings.set(MODULE_ID, RUN_SETTING, {
    at: new Date().toISOString(),
    version: String(game.modules.get(MODULE_ID)?.version ?? ""),
    books: [...new Set([...(before.books ?? []), ...books])],
  });
}

export class ImportWizardApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "sde-import-wizard",
    classes: ["sde-ui", "sde-import-wizard"],
    window: { title: "SDE.importer.wizard.windowTitle", icon: "fas fa-file-import", resizable: true },
    position: { width: 640, height: 700 },
    actions: ACTION_MAP,
  };

  static PARTS = { body: { template: `modules/${MODULE_ID}/templates/importer-wizard.hbs` } };

  /** The one open wizard, or null. */
  static _instance = null;

  /**
   * Open the wizard, or bring forward the one that is open.
   * @param {{update?:{n:number, books:string[]}}} [opts]  update: a release added content (see importer-hub-news.mjs)
   */
  static async open({ update = null } = {}) {
    if (!game.user?.isGM) { ui.notifications.warn(t("SDE.importer.notify.gmOnly")); return null; }
    if (!this._instance) {
      // "Is this book already here?" is asked of the server (listSourcePdfs checks each file); a default path nobody has
      // probed yet looks linked to resolveSourcePdf, and a book used once is not anywhere on the server.
      const have = update ? new Set((await listSourcePdfs()).filter((r) => r.linked).map((r) => r.src)) : null;
      this._instance = new ImportWizardApp({}, update, have);
    }
    this._instance.render({ force: true });
    return this._instance;
  }

  /**
   * Open on the Terrain page for hex maps already in the world. A guide that is open already is brought forward
   * instead: it may be partway through an import.
   * @param {Array<{id:string, title:string, sceneId:string, pinned?:number}>} rows
   */
  static async openTerrain(rows) {
    if (!game.user?.isGM) return null;
    if (this._instance) { this._instance.render({ force: true }); ui.notifications.info(t("SDE.importer.wizard.terrainOffer.busy")); return null; }
    const app = this._instance = new ImportWizardApp({ window: { title: "SDE.importer.wizard.terrainWindowTitle" } });
    const run = app.ctl.startTerrain(rows);   // on the Terrain page before the first draw
    await app.render({ force: true });
    await run;
    return app;
  }

  constructor(options = {}, update = null, have = new Set()) {
    super(options);
    this.ctl = new WizardController(this._env(), () => this.render());
    if (update) startUpdate(this.ctl.state, update, (src) => have.has(src));
    this._leaving = false;
    this._scroll = { page: null, top: 0 };
    this._viewedAtStart = game.scenes?.viewed?.id ?? null;   // the Terrain page takes the canvas to each hex map; closing puts it back
    this._tookCanvas = false;
  }

  // ── What Foundry supplies to the controller ────────────────────────────────

  _env() {
    const app = this;
    return {
      t,
      forge: onTheForge(),
      limitMB: FORGE_UPLOAD_LIMIT_MB,
      canUpload: !!game.user?.can?.("FILES_UPLOAD"),
      imported: !wizardFirst(),
      useOnce: (src, file) => useSessionPdf(src, file),
      uploadBook: (src, file) => uploadSourcePdf(src, file),
      // Whatever the book resolves to is what the import will read: the session copy, or the uploaded file.
      probeBook: async (src) => (await extractPdfText(resolveSourcePdf(src) ?? sessionPdfPath(src), { pages: [1] })).numPages,
      probeImage: async (file) => { const bitmap = await createImageBitmap(file); const size = { w: bitmap.width, h: bitmap.height }; bitmap.close?.(); return size; },
      uploadMap: async (file) => (await import("../adventure/adventure-scene.mjs")).uploadMapImage(file),
      run: (state, hooks) => app._run(state, hooks),
      release: () => releaseLocalPdfs(),
      confirmCancel: () => app._confirmLeave(),
      openMaps: async () => { if (!(await app._confirmLeave())) return; await app._leave(); (await import("../world-maps-app.mjs")).WorldMapsApp.open(); },
      terrainNeed: ({ id, sceneId }) => terrainToName(id, sceneId),
      openAdvanced: async () => { if (!(await app._terrainLeaveOk())) return; await app._leave({ keepBooks: true }); (await import("../importer-hub-app.mjs")).ImporterHubApp.open(); },
      // A book the guide has no recipe for: choose it here, then the advanced importer reads all of it and shows what it found.
      openThirdParty: async () => {
        const { pickThirdPartyBook, readWholeBook } = await import("../importer-hub-maintenance.mjs");
        if (!(await app._confirmLeave())) return;
        const book = await pickThirdPartyBook();
        if (!book) return;
        await app._leave({ keepBooks: true });   // a book the server refused is read from this computer: closing must not let it go
        const hub = (await import("../importer-hub-app.mjs")).ImporterHubApp.open();
        await hub.render(true);   // the parse reads the hub's window
        return readWholeBook(hub, book.path, book.label);
      },
      // A map the wizard was unsure of, or cannot do alone: the full Hex map from image flow, with its grid window.
      openHex: async (files, id) => {
        const { hexMapFromFile } = await import("../../hex-map/hex-map-flow.mjs");
        const title = HEX_MAPS.find((h) => h.id === id)?.title;
        if (files.length) await hexMapFromFile(files, { name: title, mapId: id, firstNum: hexPrint(id)?.firstNum ?? "0000" });
      },
      // The Terrain page: read a hex map and build its Legend cards (hex-legend-session.mjs), on this page rather than the tagger's.
      legendOpen: async ({ id, sceneId }, onProgress) => {
        app._tookCanvas = true;
        const { openLegendSession } = await import("../../hex-map/hex-legend-session.mjs");
        return openLegendSession({ sceneId, folder: hexPrint(id)?.folder, onProgress });
      },
      // A map whose terrain was left for later: the tagger's own Legend, on that map.
      openLegend: async (sceneId) => {
        const scene = game.scenes.get(sceneId);
        if (!scene) return;
        await (await import("../../hex-map/sampler.mjs")).viewLoaded(scene);
        (await import("../../hex-map/hex-tagger-app.mjs")).HexTaggerApp.open({ legend: true });
      },
      // The Done page's Monster art card: the Token Art manager's own discovery and Apply, so the two cannot disagree.
      artOffer: async () => (await import("../../monster-art/token-art-catalog.mjs")).TokenArtCatalog.importOffer(),
      applyArt: async () => {
        const { stats } = await (await import("../../monster-art/token-art-catalog.mjs")).TokenArtCatalog.applyAll();
        return { mapped: stats.mapped, total: stats.total };
      },
      // The brush over the map's tags, to paint over what the review left wrong.
      openBrush: async (sceneId) => {
        const scene = game.scenes.get(sceneId);
        if (!scene) return;
        await (await import("../../hex-map/sampler.mjs")).viewLoaded(scene);
        (await import("../../hex-map/hex-brush-app.mjs")).HexBrushApp.open();
      },
      close: () => app._leave(),
    };
  }

  /** The import, joined to the game (the flow itself is wizard-run.mjs). */
  async _run(state, hooks) {
    const { ImporterHubApp } = await import("../importer-hub-app.mjs");
    const { adventureBooks, findSite } = await import("../adventure/adventure-manifest.mjs");
    const { importAdventures } = await import("../adventure/adventure-book-import.mjs");
    const scenes = await import("../adventure/adventure-scene.mjs");
    const { buildSiteWithPins } = await import("../adventure/adventure-placer.mjs");
    const { buildPlaced } = await import("../adventure/adventure-pack.mjs");
    const { CHAR_SOURCES } = await import("../char-content/char-content-manifest.mjs");
    const { importKeyLocations, keyLocationBooks } = await import("../hex/hex-book-import.mjs");
    const { buildHexAdventure } = await import("../hex/hex-adventure.mjs");
    let hub = null;
    // Building a scene opens the placer, which takes the GM's view to it; the GM's view goes back where it was afterwards.
    const viewed = game.scenes?.viewed ?? null;
    try {
      const result = await runWizardImport(state, hooks, {
        t,
        adventureBooks: adventureBooks(),
        // The hub's own "Import everything", on a window nobody sees; its toasts are captured, not shown.
        library: async (opts) => { hub ??= await ImporterHubApp.openHidden(); return hub._onBatchImport(null, null, { quiet: true, ...opts }); },
        fileAdventures: (src, opts) => importAdventures(src, { ...opts, keepExisting: true }),   // "Nothing you already have will be overwritten"
        keyBooks: keyLocationBooks(),
        keyLocations: (src, opts) => importKeyLocations(src, { ...opts, keepExisting: true }),
        holidays: async (src) => (await import("../../holidays/holidays.mjs")).importHolidays(src),
        // A hex map is an adventure too: its numbered scene and the journals its pins open, packed when the map is left
        // unticked. A ticked map comes into the world and its terrain is named on the Terrain page after the run.
        hexMap: async (id, { title, firstNum, placement }) => {
          const files = filesOfHex(state, id);   // a print that ships as two halves has two, in order
          if (!files.length) return { status: "failed" };
          const made = await buildHexAdventure(files, { id, title, firstNum: firstNum ?? "0000", placement, offer: false });
          if (placement === "world") made.legend = await runMapLegend(id, made);
          return made;
        },
        siteOf: (id) => { const site = findSite(id); return site && { ...site, src: CHAR_SOURCES[site.src]?.label ?? site.src }; },
        isFiled: async (id) => (await scenes.filedSiteIds()).has(id),
        buildScene: (id, path, { placement } = {}) => {
          const site = findSite(id);
          return buildPlaced(site, () => buildSiteWithPins(site, path), { placement });
        },
      });
      // What the run made (journals, scenes) goes into folders for its books, so the sidebar can be read.
      try {
        const folders = await import("../world-folders.mjs");
        await folders.organizeWorld();
        await folders.pruneEmptyBookFolders();   // what went into the Adventures pack left its book folders empty
      } catch (err) { console.warn(`${MODULE_ID} | wizard: filing into folders failed`, err); }
      if (!result.stopped) await recordRun(state.check.ready.filter((id) => id.startsWith("book:")).map((id) => id.slice(5)));
      return result;
    } finally {
      await hub?.close();
      if (viewed && game.scenes.viewed?.id !== viewed.id && game.scenes.has(viewed.id)) await viewed.view();
    }
  }

  /** On the Terrain page with maps still unnamed, ask before the window goes (the X and Advanced both). True to go ahead. */
  async _terrainLeaveOk() {
    const left = this.ctl.state.page === "terrain" ? this.ctl.terrainLeft() : 0;
    return !left || this._confirmLeave(t("SDE.importer.wizard.leave.terrainBody", { n: left }));
  }

  /** Ask before the window goes. No body: the picks would be lost (nothing asked when there are none); a body: that sentence. */
  async _confirmLeave(body = "") {
    if (!body && !Object.keys(this.ctl.state.books).length && !Object.keys(this.ctl.state.maps).length) return true;
    return foundry.applications.api.DialogV2.confirm({
      classes: ["sde-ui", "sde-dialog"],
      window: { title: t("SDE.importer.wizard.leave.title"), icon: "fas fa-door-open" },
      content: `<p>${body || t("SDE.importer.wizard.leave.body")}</p>`,
      yes: { label: t("SDE.importer.wizard.leave.yes") },
      no: { label: t("SDE.importer.wizard.leave.no"), default: true },
      rejectClose: false,
    }).catch(() => false);
  }

  /** Close without asking. keepBooks: the checked "use once" PDFs are handed on (to the advanced importer) instead of let go. */
  async _leave({ keepBooks = false } = {}) {
    this._leaving = true;
    this._keepBooks = keepBooks;
    await this.close();
  }

  // ── The window ─────────────────────────────────────────────────────────────

  async _prepareContext() {
    return this.ctl.viewModel();
  }

  /** The body keeps its scroll through a redraw of the same page (the import bar redraws about once a job). */
  async _preRender(context, options) {
    const body = this.element?.querySelector(".sde-wiz-body");
    this._scroll = { page: this.ctl.state.page, top: body?.scrollTop ?? 0 };
    return super._preRender(context, options);
  }

  _onRender(context, options) {
    super._onRender(context, options);
    wireFiles(this.element, this.ctl);
    wireLegend(this.element, this.ctl);
    const body = this.element.querySelector(".sde-wiz-body");
    if (body && this._scroll.page === this.ctl.state.page) body.scrollTop = this._scroll.top;
  }

  /** The window's own X: a run in progress is asked to stop, anything else asks before throwing the picks away. */
  async close(options = {}) {
    if (!this._leaving) {
      if (this.ctl.state.page === "import") { this.ctl.stopRequested = true; this.ctl.changed(); return this; }
      const page = this.ctl.state.page;
      // By the Terrain page the import has happened; what leaving loses is the naming of the maps still waiting.
      if (page === "terrain" ? !(await this._terrainLeaveOk()) : page !== "done" && !(await this._confirmLeave())) return this;
    }
    if (!this._keepBooks) await releaseLocalPdfs();
    await this.ctl.legend?.close?.();
    ImportWizardApp._instance = null;
    const start = this._viewedAtStart && game.scenes.get(this._viewedAtStart);
    if (this._tookCanvas && start && game.scenes.viewed?.id !== start.id) await start.view();
    return super.close(options);
  }
}
