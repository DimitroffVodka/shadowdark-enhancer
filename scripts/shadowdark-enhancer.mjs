/**
 * Shadowdark Enhancer — entry point
 */

export { MODULE_ID } from "./shared/module-id.mjs";
import { MODULE_ID } from "./shared/module-id.mjs";
import { registerAdventurePackImport } from "./importer/adventure/adventure-pack.mjs";
import { registerA0Prompt } from "./hex-map/a0-prompt.mjs";
import { hexNumberAt, hasHexNumbering } from "./hex-map/hex-number-api.mjs";
import { registerHexCoordinates } from "./hex-map/coordinate-overlay.mjs";
import { registerMapNetwork } from "./hex-map/map-network.mjs";
import { registerHexMapControls } from "./hex-map/hex-map-controls.mjs";
import { HexExplorer, registerHexExplorer, ownsHexData } from "./hex-map/hex-explorer.mjs";
import { registerHexHud } from "./hex-map/hex-hud.mjs";
import { HexRecords, isHexAdopted, registerHexRecordProjections } from "./hex-map/hex-records.mjs";
import { adoptHexScene, registerHexAdoption } from "./hex-map/hex-adoption.mjs";
import { HexFog, ownsHexFog, registerHexFog } from "./hex-map/hex-fog.mjs";
import { ownsBakedMap, registerBakedMaps } from "./hex-map/baked-map.mjs";
import { fillKeyedGround, removeKeyedGround } from "./hex-map/keyed-ground.mjs";
import { ICONS } from "./shared/icons.mjs";
import { claimGmTab, isActiveGM } from "./shared/gm-relay.mjs";

import { applyTabFont, registerSettings } from "./shared/settings.mjs";
import { rulesApi } from "./rules-data/rules-data-core.mjs";
import { storedRulesFor } from "./rules-data/rules-data-scope.mjs";
import { registerRulesNotice } from "./rules-data/rules-data-notice.mjs";
import { timeApi, registerTimeHooks } from "./time/time.mjs";
import { applyWorldCalendar, registerCalendar } from "./calendar/calendar.mjs";
import { overlandState, isOverland, rollWeather, startDay, resume, forage, makeCamp, registerOverland, partyReading, setTravelPace, setAutoTravel, setAutoGoal, travelBlocked, rulesScene } from "./overland/overland.mjs";
import { TravelBar } from "./overland/overland-bar.mjs";
import { registerHexRules } from "./overland/hex-rules.mjs";
import { Party } from "./party/party.mjs";
import { registerCamping } from "./camping/camping.mjs";
import { registerGrinder } from "./camping/grinder.mjs";
import { registerStage } from "./stage/stage.mjs";

import { registerCarousing, carousingOpen, carousingOf, requestCarousing } from "./carousing/carousing.mjs";

import { PartyApp, registerParty } from "./party/party-app.mjs";
import { registerPartyStash } from "./party/party-stash.mjs";
import { registerPartyMovement, requestMovement, configureMovement, movementStatus } from "./party/party-movement.mjs";
import { registerPartyHUD } from "./party/party-hud.mjs";
import { registerPartyLight } from "./party/party-light.mjs";
import { registerPartyRoll } from "./party/party-roll.mjs";
import { registerRoute, resumeAutoTravel } from "./overland/route.mjs";
import { registerSky, registerWeatherVisuals } from "./overland/sky.mjs";
import { registerWeatherLooks } from "./overland/weather-looks.mjs";
import { CrawlState } from "./crawl-strip/crawl-state.mjs";
import { CrawlStrip } from "./crawl-strip/crawl-strip.mjs";
import { registerCrawlTracker, refreshTracker } from "./crawl-strip/crawl-tracker.mjs";
import { init as luckRerollInit } from "./luck-reroll/luck-reroll.mjs";
import { init as blitzInit } from "./modes-of-play/blitz.mjs";
import { init as hunterInit } from "./modes-of-play/hunter.mjs";
import { init as pulpInit } from "./modes-of-play/pulp.mjs";
import * as Dying from "./dying/dying.mjs";
import { init as spellMishapInit } from "./spell-mishap/spell-mishap.mjs";
import { init as prayerRollInit } from "./character-sheet/prayer-roll.mjs";
import { init as tempHpFieldInit } from "./character-sheet/temp-hp-field.mjs";
import { registerTempHp, tempHpOf, setTempHp, giveTempHp } from "./shared/temp-hp.mjs";
import { init as scavengerInit } from "./scavenger/scavenger.mjs";
import { Parry } from "./parry/parry.mjs";
import { Taunt } from "./taunt/taunt.mjs";
import { StatDamage } from "./stat-damage/stat-damage.mjs";
import { StatRiders } from "./stat-damage/stat-riders.mjs";
import { CrawlBar }      from "./crawl-bar/crawl-bar.mjs";
import { registerHiddenSync } from "./crawl-strip/hidden-sync.mjs";
import { registerTurnSkip } from "./crawl-strip/turn-skip.mjs";
import { registerTurnCallouts } from "./crawl-strip/turn-callouts.mjs";
import { registerVsScreen } from "./crawl-strip/vs-screen.mjs";
import { registerCombatTableOptions } from "./crawl-strip/combat-table-options.mjs";
import { MovementTracker } from "./crawl-strip/movement-tracker.mjs";
import { registerMountedTokens } from "./mounted/mounted-tokens.mjs";
import { EncounterCheck } from "./encounter/encounter-check.mjs";
import { openCodex, registerCodex } from "./encounter/encounter-codex.mjs";
import { tableForHex } from "./encounter/encounter-terrain.mjs";
import { migrateEncounterSources } from "./encounter/encounter-sources.mjs";
import { MonsterCreator } from "./monster-creator/encounter-creator.mjs";
import {
  listMonsterSpellSources,
  previewMonsterSpellLibrary,
  runMonsterSpellLibraryRefresh,
} from "./monster-creator/monster-spell-library.mjs";
import { runMonsterSpellUpdateGate } from "./monster-creator/monster-spell-update-gate.mjs";
import { createMutatedActor } from "./monster-creator/monster-mutator.mjs";
import { registerQuickAdjustHUD } from "./monster-creator/quick-adjust-app.mjs";
import { catalog as monsterTableCatalog } from "./monster-creator/monster-table-runtime.mjs";
import { LootCatalog } from "./loot/loot-catalog.mjs";
import { LootGenerator } from "./loot/loot-generator.mjs";
import { LootDelivery } from "./loot/loot-delivery.mjs";
import { LootDrops } from "./loot/loot-drops.mjs";
import { NpcInventory } from "./npc-inventory/npc-inventory.mjs";
import { ItemDrops } from "./loot/item-drops.mjs";
import { LootTableTag } from "./loot/loot-table-tag.mjs";
import { TableRegistry } from "./importer/tables/table-registry.mjs";
import {
  MAGIC_SET_DEFS,
  catalog as magicCatalog,
  buildSetSeed as magicBuildSetSeed,
  buildChildSeed as magicBuildChildSeed,
} from "./magic-forge/magic-table-runtime.mjs";
import { boundCount } from "./loot/loot-table-catalog.mjs";
import { installCompoundRollTable } from "./importer/tables/compound-table.mjs";
import { installLoadingDialogGuard } from "./shared/loading-dialog-guard.mjs";
import { TableEnricher } from "./importer/tables/table-enrich.mjs";
import { MonsterImporterAPI } from "./importer/monsters/monster-importer-app.mjs";
import { segmentDump } from "./importer/dump-segmenter.mjs";
import { parseItem } from "./importer/items/item-parser.mjs";
import { ItemImporter } from "./importer/items/item-importer.mjs";
// Curated-icon maps register themselves on import (A4). Loaded here, once and
// unconditionally, so every consumer sees the same registry regardless of which
// of them happens to be reached first. Each map module owns its data rows.
import "./shared/curated-icon-maps/index.mjs";
import { MonsterLinker } from "./importer/monsters/monster-linker.mjs";
import { LootLinker } from "./loot/loot-linker.mjs";
import { ensureLootPack } from "./loot/loot-pack.mjs";
import { findSuitePack } from "./shared/compendium-suite.mjs";
import { generatedItemId, planGeneratedItems, reconcileGeneratedItems } from "./shared/generated-items.mjs";
import { buildBundle, exportBundle, applyBundle } from "./importer/bundle-io.mjs";
import { MerchantShop } from "./merchant/merchant-shop.mjs";
import { PartyXP } from "./party-xp/party-xp.mjs";
import { SessionRecap } from "./session-recap/session-recap.mjs";
import { DowntimeSession } from "./downtime/downtime-session.mjs";
import { Renown } from "./renown/renown.mjs";
import { Quests, openQuestLog, registerQuests } from "./quests/quests.mjs";
import { registerQuestClock } from "./quests/quest-clock.mjs";
import { registerQuestNotices } from "./quests/quest-notices.mjs";
import { Troubles, registerTroubles } from "./troubles/troubles.mjs";
import { Rumors, registerRumors } from "./rumors/rumors.mjs";
import { registerTownEntryPoints } from "./town/town-entry-points.mjs";
import { registerTownRestock } from "./town/town-restock.mjs";
import { registerActorTypes, WARBAND_TYPE } from "./actors/register-actors.mjs";
import { bastionApi } from "./bastion/register-bastion.mjs";
import { registerTraps, trapsApi } from "./traps/traps.mjs";
import { registerWarbandUpkeep } from "./actors/warband-upkeep.mjs";
import { registerWarbandUpgrades } from "./actors/warband-upgrades.mjs";
import { registerWarbandCombat } from "./actors/warband-combat.mjs";
// Imported for its top-level createChatMessage hook: the out-of-combat
// initiative sync must be live on the GM from load, not only after the GM
// personally triggers the lazy import in crawl-strip. Otherwise a player who
// rolls OoC initiative first reaches a GM whose hook isn't registered yet and
// the roll never lands in CrawlState.
import "./crawl-strip/initiative-manager.mjs";
import { registerArtGalleryQuery } from "./char-builder/art-gallery.mjs";
import { registerCreateQuery } from "./char-builder/commit.mjs";
import { ClassAbilityUses } from "./char-builder/class-ability-uses.mjs";
import { registerBuilderEntryPoints } from "./char-builder/entry-points.mjs";
import { MonsterTokenArt } from "./monster-art/monster-token-art.mjs";
import { TokenArtCatalog } from "./monster-art/token-art-catalog.mjs";
import { PdfSheetExport } from "./pdf-export/pdf-sheet-export.mjs";
import { initRivalClassTable } from "./forge-loot/rival-class-table-adapter.mjs";

// Foundry can retain a module stylesheet across reloads while fetching fresh
// templates, producing unstyled block-flow UI. Keep the manifest stylesheet as
// the startup fallback, then layer a content-addressed copy above it. The layout
// contract test requires this revision to change whenever the CSS file changes.
const STYLESHEET_REV = "932fd2388061";

// The same problem for the SCRIPTS, which cannot be solved the same way: their
// URLs come from the manifest, which Foundry validates as real package paths,
// so there is nowhere to hang a `?v=`. A browser holding an old copy therefore
// keeps running it after an update, silently — no error, nothing in the UI. On
// 2026-09-18 that cost a whole map-classification pass: the tab was running a
// previous build's classifier defaults while the files on disk had newer ones,
// and the only symptom was "the results are still bad".
//
// So: stamp one content hash in two places and let the running code compare
// them. This constant ships INSIDE the bundle (cacheable, therefore possibly
// stale); module.json carries the same hash and is fetched fresh at runtime. A
// mismatch is a stale cache by construction — it cannot be anything else. Both
// stamps are written by `npm run inventory` and gated by `inventory:check`.
const BUILD_REV = "3a2cffb602f4";

/**
 * Tell the user when their browser is running an old build of this module, and
 * offer the reload that actually fixes it.
 *
 * A plain reload is not enough on its own: the script URLs have not changed, so
 * the cache serves the same stale bytes again. Re-fetching each one with
 * `cache: "reload"` replaces the cache entry first, so the reload that follows
 * gets the new code.
 */
/**
 * Every script URL this module ships, walked from the installed files.
 *
 * Not `performance.getEntriesByType("resource")`: that lists only what the page
 * has loaded so far, which on a fresh tab is a fraction of the module. The
 * files it misses are the lazily-imported ones — and those are the ones that
 * hurt, because a stale copy sits in the cache until the feature is opened and
 * then loads old code with everything else new (a stale `hex-map/legend.mjs`
 * silently ran a previous build's classifier defaults on 2026-09-18).
 *
 * Falls back to the resource timeline if browsing is unavailable — a partial
 * refresh beats none.
 */
async function moduleScriptUrls() {
  const root = `modules/${MODULE_ID}/scripts`;
  const out = [];
  try {
    const browse = foundry.applications.apps.FilePicker.implementation.browse;
    const queue = [root];
    while (queue.length) {
      const dir = queue.shift();
      const res = await browse("data", dir, { extensions: [".mjs", ".js"] });
      out.push(...(res.files ?? []).filter((f) => /\.m?js$/.test(f)));
      queue.push(...(res.dirs ?? []));
    }
  } catch (err) {
    console.warn(`${MODULE_ID} | could not list module scripts; refreshing only what is loaded`, err);
    return [...new Set(performance.getEntriesByType("resource")
      .map((e) => e.name)
      .filter((u) => u.includes(`/modules/${MODULE_ID}/`) && /\.m?js(\?|$)/.test(u)))];
  }
  return out;
}

async function checkBuildRev() {
  try {
    // Cache-busted by query AND by no-store: the query alone is enough for the
    // HTTP cache, but a service worker may answer the request from its own.
    const res = await fetch(`modules/${MODULE_ID}/module.json?v=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return;
    const onDisk = (await res.json())?.flags?.buildRev;
    // No stamp on disk means an unstamped build (a working tree mid-edit); that
    // is not evidence of staleness, so say nothing.
    if (!onDisk || onDisk === BUILD_REV) return;

    console.warn(`${MODULE_ID} | stale scripts: running ${BUILD_REV}, ${onDisk} is installed.`);
    const reload = await foundry.applications.api.DialogV2.confirm({
      classes: ["sde-ui", "sde-dialog"],
      // Old cached code reads these keys from whatever en.json is installed,
      // so renaming one blanks the very dialog meant to rescue that build.
      window: { title: "SDE.staleBuild.title" },
      content: `<p>${game.i18n.localize("SDE.staleBuild.body")}</p>`
        + `<p>${game.i18n.localize("SDE.staleBuild.prompt")} <em>${game.i18n.format("SDE.staleBuild.versions",
          { cached: BUILD_REV, installed: onDisk })}</em></p>`,
      yes: { label: "SDE.staleBuild.reload", icon: "fa-solid fa-rotate" },
      no: { label: "SDE.staleBuild.keepGoing" },
      // Closing the window is "keep going", not an error to swallow below.
      rejectClose: false,
      modal: true,
    });
    if (!reload) return;

    // The service worker keeps its own copy, which a reload would serve back.
    try {
      for (const r of (await navigator.serviceWorker?.getRegistrations()) ?? []) await r.unregister();
      for (const k of (await globalThis.caches?.keys()) ?? []) await globalThis.caches.delete(k);
    } catch { /* not available in every context; the refetch below still helps */ }

    for (const url of await moduleScriptUrls()) {
      await fetch(url, { cache: "reload" }).catch(() => {});
    }
    location.reload();
  } catch (err) {
    // Never let a cache check stop the module from loading.
    console.warn(`${MODULE_ID} | could not check the build revision`, err);
  }
}

function ensureFreshStylesheet() {
  const id = `${MODULE_ID}-fresh-stylesheet`;
  document.getElementById(id)?.remove();
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `modules/${MODULE_ID}/styles/shadowdark-enhancer.css?v=${STYLESHEET_REV}`;
  // Foundry pulls the manifest stylesheet in via an @import (inside a shared
  // inline <style>) and/or a plain <link>. That copy is served from cache and
  // can be STALE — an old build's `!important` rules then win over this
  // content-addressed copy regardless of specificity, so edited styles never
  // appear until a manual cache-clear (which Foundry's Ctrl+Shift+R interception
  // makes awkward). Once the fresh copy has loaded, drop the stale one so only
  // the current CSS applies. Gated on `load` so there's never a frame without
  // our stylesheet; re-run at `ready` as a backstop for late @import injection.
  const cssPath = `modules/${MODULE_ID}/styles/shadowdark-enhancer.css`;
  const drop = () => dropStaleModuleStylesheet(cssPath, id);
  link.addEventListener("load", drop, { once: true });
  document.head.append(link);
  if (link.sheet) drop();          // already cached/parsed synchronously
  Hooks.once("ready", drop);
}

// Remove the stale manifest copy of our stylesheet: delete any @import rule that
// pulls it in (leaving other modules' imports in the shared <style> untouched)
// and disable any non-content-addressed <link> to it. Never touches the fresh
// `?v=` copy (id === keepId, or any href carrying `?v=`). Idempotent.
function dropStaleModuleStylesheet(cssPath, keepId) {
  try {
    for (const sheet of document.styleSheets) {
      let rules;
      try { rules = sheet.cssRules; } catch { continue; } // cross-origin
      if (!rules) continue;
      for (let i = rules.length - 1; i >= 0; i--) {
        const r = rules[i];
        if (r.type === CSSRule.IMPORT_RULE && (r.href || "").includes(cssPath)) {
          try { sheet.deleteRule(i); } catch { /* live sheet churn */ }
        }
      }
    }
    for (const l of document.querySelectorAll('link[rel~="stylesheet"]')) {
      if (l.id === keepId) continue;
      const href = l.getAttribute("href") || "";
      if (href.includes(cssPath) && !href.includes("?v=")) l.disabled = true;
    }
  } catch (err) {
    console.warn(`${MODULE_ID} | could not drop stale stylesheet`, err);
  }
}

// Register the Mount/Boat actor sub-types in `i18nInit`. The mount type reuses
// the Shadowdark system's NpcSD model + NpcSheetSD sheet, which the system
// registers in its own `init` hook — and module init hooks can run BEFORE the
// system's. `i18nInit` fires after ALL init hooks (so the SD classes exist via
// game.system.models/sheets) but BEFORE world documents are instantiated (so
// the data model applies to every mount actor, including saved ones). `setup`
// is too late — it fires after the documents are built.
Hooks.once("i18nInit", () => {
  registerActorTypes();
  registerTraps();
});

// Adventure maps built before the pin art, or its label size, existed take the current look when a GM views them.
Hooks.on("canvasReady", async (cv) => {
  const scene = cv?.scene;
  if (!game.user?.isActiveGM || !scene?.getFlag(MODULE_ID, "adventureMap")) return;
  try { await (await import("./importer/adventure/adventure-scene.mjs")).refreshPinArt(scene); }
  catch (err) { console.warn(`${MODULE_ID} | adventure pins: could not refresh`, err); }
});

// DialogV2 only marks the default button with `autofocus`; give it the class the Enhancer's dialog look styles.
Hooks.on("renderDialogV2", (app, element) => {
  if (!app.options.classes?.includes("sde-dialog")) return;
  element.querySelector(".form-footer button[autofocus]")?.classList.add("default");
});

Hooks.once("init", () => {
  ensureFreshStylesheet();
  // Of a GM signed in in several tabs of one browser, one does the GM's work (#288).
  claimGmTab(game.userId, BUILD_REV);
  // After `ready`, so the warning lands on a built UI rather than the load screen.
  Hooks.once("ready", () => { if (game.user?.isGM) checkBuildRev(); });
  console.log(`${MODULE_ID} | init`);
  // Keep the derived Rival class table in step with class imports.  The
  // listener is GM-gated and debounced; ClassIndex.invalidate() itself stays a
  // synchronous cache operation with a fire-and-forget notification.
  initRivalClassTable({ game });
  registerSettings();
  // Before setupGame, which builds game.time from CONFIG.
  applyWorldCalendar();
  registerAdventurePackImport();
  // This client's Show weather effects switch (#294), before the first canvas draw.
  registerWeatherVisuals();
  registerWeatherLooks();
  // timeAdvanced: the active GM reports what each world-time change crossed (#227).
  registerTimeHooks();
  // Register Western Reaches as an official source tag for items, so it appears
  // in the Source dropdown alongside the system's built-in books.
  const sd = game.shadowdark;
  if (sd?.config?.OFFICIAL_SOURCES && !sd.config.OFFICIAL_SOURCES["western-reaches"]) {
    sd.config.OFFICIAL_SOURCES["western-reaches"] = "Shadowdark RPG: Western Reaches";
  }
  MerchantShop.registerSettings();
  SessionRecap.registerSettings();
  ItemDrops.registerSettings();
  Renown.registerSettings();
  MonsterTokenArt.register();
  // Quest Log: its keybinding can only be registered during init.
  registerQuests();
  // Dates on quests: appears-on and fail-at-the-deadline, on the clock (never on an edit).
  registerQuestClock();
  // Pop-ups for players when a quest they can see changes.
  registerQuestNotices();
  registerTroubles();
  // The GM-only "Rules Data isn't set" cards get their button (#299).
  registerRulesNotice();
  // Warbands' upkeep and healing on the clock (#204): settings and the timeAdvanced subscriber.
  registerWarbandUpkeep(WARBAND_TYPE);
  registerWarbandUpgrades();
  // Warbands in mass combat (#203): the commander's initiative and automatic morale.
  registerWarbandCombat(WARBAND_TYPE);
  // Hex rules on hex maps (#257): no token light or token vision there. Must
  // run in init, before the canvas is built from CONFIG.
  registerHexRules();
  registerHexFog();
  registerBakedMaps();
  registerHexCoordinates();
  registerMapNetwork();
  registerHexMapControls();
  registerHexExplorer();
  // Hex Data from the token standing in the hex, since a token hides the bare hex from the pointer.
  registerHexHud();
  registerHexAdoption();
  // Disclosed-hex projection journals carry player fog data; they are not reading material and stay out of the sidebar.
  registerHexRecordProjections();
  // The route and click-to-travel on the hex map (#257).
  registerRoute();
  // Out-of-combat tracker as a sidebar tab, beside Combat. Must run in init:
  // Game#initializeUI constructs CONFIG.ui entries during setup, and anything
  // registered after that pass never gets an instance.
  registerCrawlTracker();
  // "Export to PDF" header button on owned Shadowdark player sheets.
  PdfSheetExport.register();
  // Char-builder art gallery: registered on every client, but only ever executed on
  // the GM's, so permission-less players can browse the curated folder by proxy.
  registerArtGalleryQuery();
  registerCreateQuery();
  LootDelivery.init();
  LootTableTag.init();
  TableRegistry.init();
  // Compound generators: wrap RollTable.draw so flagged tables roll every
  // column and post one combined card (sidebar sheet Roll + our hub button).
  installCompoundRollTable();
  // After the compound wrap: a GM's hand-rolled rumor is marked drawn (#190).
  registerRumors();
  // Town landing page: the GM's "Landing page" entry in the Scenes directory menu.
  registerTownEntryPoints();
  registerTownRestock();

  // Handlebars helpers
  Handlebars.registerHelper("includes", (arr, val) => {
    if (!Array.isArray(arr)) return false;
    return arr.includes(val);
  });

  Handlebars.registerHelper("array", (...args) => {
    // Handlebars passes the "options" object as the last argument
    return args.slice(0, -1);
  });

  // Number.isFinite as a Handlebars predicate — used to render "—"
  // instead of "NaN" for NPCs without a level value set.
  Handlebars.registerHelper("isFinite", (v) => Number.isFinite(v));

  // Join an array for display (Monster Importer renders attack ranges as
  // "close, near"). Handlebars passes its options object as the last arg, so
  // a non-string separator falls back to ", ".
  Handlebars.registerHelper("join", (arr, sep) =>
    Array.isArray(arr) ? arr.join(typeof sep === "string" ? sep : ", ") : "");

  // Live census partial — shared by the Monsters/Items dashboards (per-source
  // have/gap list with seed-the-paste-box shortcuts).
  foundry.applications.handlebars
    .getTemplate(`modules/${MODULE_ID}/templates/partials/census.hbs`)
    .then((tpl) => Handlebars.registerPartial("sdeCensus", tpl))
    .catch((err) => console.error(`${MODULE_ID} | failed to register sdeCensus partial:`, err));

  // Recursive Manage-tree node partial (importer hub's Manage strip).
  foundry.applications.handlebars
    .getTemplate(`modules/${MODULE_ID}/templates/partials/tree-node.hbs`)
    .then((tpl) => Handlebars.registerPartial("sdeTreeNode", tpl))
    .catch((err) => console.error(`${MODULE_ID} | failed to register sdeTreeNode partial:`, err));

  // Character-builder step body partials (dynamic partial lookup by step).
  const cbPartials = {
    "sde-cb-list": `modules/${MODULE_ID}/templates/char-builder/partials/list.hbs`,
    "sde-cb-stats": `modules/${MODULE_ID}/templates/char-builder/steps/stats.hbs`,
    "sde-cb-ancestry": `modules/${MODULE_ID}/templates/char-builder/steps/ancestry.hbs`,
    "sde-cb-class": `modules/${MODULE_ID}/templates/char-builder/steps/class.hbs`,
    "sde-cb-languages": `modules/${MODULE_ID}/templates/char-builder/steps/languages.hbs`,
    "sde-cb-origins": `modules/${MODULE_ID}/templates/char-builder/steps/origins.hbs`,
    "sde-cb-hp": `modules/${MODULE_ID}/templates/char-builder/steps/hp.hbs`,
    "sde-cb-gold": `modules/${MODULE_ID}/templates/char-builder/steps/gold.hbs`,
    "sde-cb-hp-gold": `modules/${MODULE_ID}/templates/char-builder/steps/hp-gold.hbs`,
    "sde-cb-gear": `modules/${MODULE_ID}/templates/char-builder/steps/gear.hbs`,
    "sde-cb-preview": `modules/${MODULE_ID}/templates/char-builder/steps/preview.hbs`,
    "sde-cb-placeholder": `modules/${MODULE_ID}/templates/char-builder/steps/placeholder.hbs`,
  };
  for (const [name, path] of Object.entries(cbPartials)) {
    foundry.applications.handlebars
      .getTemplate(path)
      .then((tpl) => Handlebars.registerPartial(name, tpl))
      .catch((err) => console.error(`${MODULE_ID} | failed to register ${name} partial:`, err));
  }

  // Editing an existing character (#168 P6): a header button on a Player sheet
  // and an "Edit in Character Builder" entry in the Actor directory's context menu.
  registerBuilderEntryPoints();
  registerParty();
  registerPartyStash();
  registerPartyMovement();
  registerPartyHUD();
  registerPartyLight();
  registerPartyRoll();
  registerCamping();
  // Before registerTempHp: both wrap applyDamage on ready, and this one must sit inside it (see damageWithOverflow).
  registerGrinder();
  registerStage();
  registerTempHp();
  registerCarousing();
  registerCodex();

  // "Character Builder" launch button in the Actors sidebar header — the single
  // entry point for a fresh build. It opens the builder with no actor (it creates a fresh one on
  // finish), so players don't need an existing sheet to start. Shown to every
  // user regardless of the ACTOR_CREATE permission (deliberate: players may not
  // hold that perm in every world but should still be able to launch the
  // builder). Sits alongside the core Create Actor / Create Folder buttons.
  Hooks.on("renderActorDirectory", (_app, html) => {
    const root = html instanceof HTMLElement ? html : html?.[0];
    const header = root?.querySelector(".directory-header");
    if (!header) return;
    if (header.querySelector(".sde-char-builder-launch")) return;
    // The core action-buttons row is only rendered when the user may create an
    // actor/folder; for permission-less players it can be absent. Reuse it when
    // present, otherwise build our own row so the button still shows.
    let actions = header.querySelector(".header-actions.action-buttons");
    if (!actions) {
      actions = document.createElement("div");
      actions.className = "header-actions action-buttons flexrow";
      header.prepend(actions);
    }
    // Mirror the Shadowdark system's own character-generator-button markup so
    // the button inherits the system's header styling; our own class is kept
    // for the click handler + dedup guard.
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "character-generator-button sde-char-builder-launch";
    btn.innerHTML =
      ICONS.charBuilder +
      `<b class="button-text">${game.i18n.localize("SDE.charBuilder.title")}</b>`;
    btn.addEventListener("click", async () =>
      (await import("./char-builder/char-builder-app.mjs")).ShadowdarkCharBuilder.open());
    actions.appendChild(btn);

    // GM-only: re-skin NPC tokens/portraits with art from a locally-installed
    // art module (default: the licensed Monster Manual). Reference-only.
    if (game.user.isGM && !actions.querySelector(".sde-monster-art-launch")) {
      const artBtn = document.createElement("button");
      artBtn.type = "button";
      artBtn.className = "sde-monster-art-launch";
      artBtn.innerHTML = `${ICONS.monsterArt}<span>${game.i18n.localize("SDE.tokenArt.button")}</span>`;
      artBtn.addEventListener("click", async () =>
        (await import("./monster-art/token-art-manager-app.mjs")).TokenArtManagerApp.open());
      actions.appendChild(artBtn);
    }
  });

  // Expose API. Public, versioned surface (REQ-26) — additive changes bump
  // the minor version, breaking changes the major. Mirrored at
  // game.modules.get(MODULE_ID).api on ready; consumers should listen for
  // the "shadowdarkEnhancer.ready" hook. Reference: docs/API.md.
  game.shadowdarkEnhancer = {
    // 1.5.0 — additive: hexMaps namespace (hex tagger, dataset, hand-off).
    // 1.6.0 — additive: statDamage namespace (tracked ability damage).
    // 1.7.0 — additive: quests namespace (the Quest Log) and questsChanged.
    // 1.8.0 — additive: dying namespace and the crawlRound hook (#181).
    // 1.9.0 — additive: holidays namespace (City of Masks holidays, #191).
    // 1.10.0 — additive: rules namespace (rules data: terrain costs, climate, limits).
    // 1.11.0 — additive: encounter.tableForHex (the table for a hex by region and terrain).
    // 1.12.0 — additive: time namespace and the timeAdvanced hook (Overland O1, #227).
    // 1.13.0 — additive: time.advanceOffDuty (the off-duty clock move, Overland O2, #228).
    // 1.14.0 — additive: overland namespace and the overland* hooks (Overland O3, #229).
    // 1.15.0 — additive: overland.rollWeather (Overland O4, #230).
    // 1.16.0 — additive: overland.startDay, and moves spend the day's budget (Overland O5, #231).
    // 1.17.0 — additive: overland.resume, encounter.check options, travel checks (Overland O6, #232).
    // 1.18.0 — additive: overland.forage and makeCamp, time.advanceOffDuty(0) (Overland O7, #233).
    // 1.19.0 — additive: time.isNight(t, { region }), the sky on scenes (Overland O9, #235).
    // 1.20.0 — additive: overland.startDay({ hexes }), the day's hexes typed in Start day.
    // 1.21.0 — additive: encounter.check({ travel }), a travel draw's points of interest (#273).
    // 1.22.0 — additive: downtime.isOpen(), and a session's 2d6 days move the clock off duty (#198).
    // 1.23.0 — additive: troubles namespace, the Trouble tracker (#193).
    // 1.24.0 — additive: rumors namespace and the rumorsChanged hook, the Rumors Heard ledger (#190).
    // 1.25.0 — additive: encounter.check({ quiet }), hexMaps.makePlayable, overland.partyMethod and
    //   setPace; overland.startDay reads the method and the pace when they're left out (#257).
    // 1.26.0 — additive: hexMaps.numberAt and hexMaps.hasNumbering, the tagger's hex numbers for
    //   Shadowdark Extras' Map Coordinates.
    // 1.27.0 — additive: the bastion namespace, the Bastion actor type and its sheet.
    // 1.28.0 — additive: the traps namespace and the trap Region behavior.
    // 1.29.0 — additive: the tempHp namespace, a temporary-hit-point pool that damage spends before HP.
    // 1.30.0 — additive: the hexFogChanged hook, one per redraw of the viewed hex scene's fog (#490).
    // 1.31.0 — additive: owns("hex.baked", scene), a map baked with Extras that the Enhancer draws itself.
    // 1.32.0 — additive: quest steps gain parent and secret, quests gain reveal; a non-GM gets the player view.
    //          Also giver, rewards.notes, startsAt, deadline, autoFail and the questLine chat flag (see docs/API.md).
    // 1.33.0 — additive: encounter.openCodex, the players' Encounters Met journal.
    // 1.34.0 — additive: overland.setAutoTravel, the standing automatic journey; the travel state gains auto.
    // 1.35.0 — additive: the automatic journey's saved destination (overland.autoGoal) and Travel > Resume auto.
    // 1.36.0 — additive: overland.travelBlocked, why the party cannot enter a destination today.
    // 1.37.0 — additive: rumors.tell and rumors.pick, and give's announce (#598).
    // 1.38.0 — additive: rules.terrainCost({ sailing }); overland.partyMethod reads the party's aboard
    //   link and startDay sails only aboard, ignoring boatUuid (#602).
    apiVersion: "1.38.0",
    // The one travel state per world (scripts/overland/overland.mjs): a copy
    // with hexes left, climate, storm, harshness and night derived; whether
    // travel is on; today's weather roll, the travel day's start, Continue
    // after an encounter stopped the clock, and camp (GM); forage (any owner).
    overland: {
      state: () => overlandState(),
      isActive: () => isOverland(),
      rollWeather: (options) => rollWeather(options),
      startDay: (options) => startDay(options),
      partyMethod: () => partyReading(),
      setPace: (pace) => setTravelPace(pace),
      setAutoTravel: (on) => setAutoTravel(on),
      setAutoGoal: (goal) => setAutoGoal(goal),
      resumeAutoTravel: () => resumeAutoTravel(),
      travelBlocked: (goal) => travelBlocked(goal),
      resume: () => resume(),
      forage: (actorId) => forage(actorId),
      makeCamp: () => makeCamp(),
    },
    // Readings on Foundry's world clock: season, day and night, sun, moon,
    // anchors, the date string. Synchronous, any user (scripts/time/time.mjs).
    // advanceOffDuty is the one writer: GM only, async (scripts/time/off-duty.mjs).
    time: timeApi,
    // Holidays for carousing (Shadowdark Extras reads `today`). Both async and
    // lazy; a holiday is listed once the GM has imported its journal page.
    holidays: {
      list: async () => (await import("./holidays/holidays.mjs")).listHolidays(),
      today: async (opts) => (await import("./holidays/holidays.mjs")).holidaysToday(opts),
    },
    // Guided, ordered Character Builder — a replacement for the system's
    // random generator. `open({ level0?, actor? })` renders the wizard.
    charBuilder: {
      open: async (opts = {}) =>
        (await import("./char-builder/char-builder-app.mjs")).ShadowdarkCharBuilder.open(opts),
      // Lazy since the 0.11.x lazy-load pass: the wizard parses on first use.
      // The bare-class `app` property became the async `appClass()` accessor
      // (docs/API.md) — a sync class handle would force the whole tree eager.
      appClass: async () =>
        (await import("./char-builder/char-builder-app.mjs")).ShadowdarkCharBuilder,
      // Read-only dry run of editing an existing character: logs what the
      // builder would load from `actor` and what it would keep as-is.
      describeActor: async (actor) =>
        (await import("./char-builder/hydrate.mjs")).describeActor(actor),
      // The safety net for editing an existing character: the builder takes a
      // before-image, and a GM or an owner can put the character back.
      takeBeforeImage: async (actor, opts) =>
        (await import("./char-builder/before-image.mjs")).takeBeforeImage(actor, opts),
      hasBeforeImage: async (actor) =>
        (await import("./char-builder/before-image.mjs")).hasBeforeImage(actor),
      describeBeforeImage: async (actor) =>
        (await import("./char-builder/before-image.mjs")).describeBeforeImage(actor),
      restoreBeforeImage: async (actor) =>
        (await import("./char-builder/before-image.mjs")).restoreBeforeImage(actor),
    },
    // Vehicles. `importBoats()` is the macro-friendly entry for the Western
    // Reaches boats (p118) — the Importer Hub Manage tree exposes the same per
    // boat via Unlock rows. Parses the cited page from the user's own PDF; no
    // stats are bundled.
    actors: {
      importBoats: async () => {
        const { ImporterHubApp } = await import("./importer/importer-hub-app.mjs");
        return ImporterHubApp.openContentUnlock({ name: "Canoe", src: "WR", type: "Boat", page: "118" });
      },
    },
    // Bastions: the actor type, its rules and the places the party owns.
    bastion: bastionApi(),
    // Traps for map making: a Region behavior that springs when a token moves in, and the Core Traps generator.
    traps: trapsApi(),
    // Universal dump segmentation (D9): one paste → typed buckets.
    import: {
      // Pure, synchronous. Returns { monsters, items, tables, skipped }.
      segment: (text) => segmentDump(text),
    },
    // Bulk items importer (Phase 11). parse is pure; create is GM-only and
    // files into the sde-items suite pack with conflict handling.
    items: {
      parse: (blockText) => parseItem(blockText),
      create: (drafts, opts) => ItemImporter.createItems(drafts, opts),
    },
    // Name → compendium resolution, Core/system-first (D3).
    linker: {
      resolveMonster: async (name) => {
        const want = String(name ?? "").trim().toLowerCase();
        if (!want) return null;
        const index = await MonsterLinker.buildIndex();
        const hit = index.find((e) => (e.nameLower ?? e.name.toLowerCase()) === want);
        return hit ? { uuid: hit.uuid, name: hit.name } : null;
      },
      resolveItem: async (name) => {
        const want = String(name ?? "").trim().toLowerCase();
        if (!want) return null;
        const index = await LootLinker.buildItemIndex();
        const hit = index.find((e) => e.nameLower === want);
        return hit ? { uuid: hit.uuid, name: hit.name } : null;
      },
      invalidate: () => { MonsterLinker.invalidate(); LootLinker.invalidate(); },
    },
    // Suite export/import bundle (Phase 13). All GM-only; apply never
    // overwrites or deletes existing documents (D6).
    bundle: {
      build: () => buildBundle(),
      export: () => exportBundle(),
      apply: (b) => applyBundle(b),
    },
    encounter: {
      // Options (1.17.0): { threshold, hex, label, clockLabel }; none is the crawl's check.
      check: (options) => EncounterCheck.check(options),
      openRoller: async (tab, seed) =>
        (await import("./encounter/encounter-roller-app.mjs")).EncounterRollerApp.open(tab, seed),
      setActiveTable: (uuid) => game.settings.set(MODULE_ID, "encounterTableUuid", uuid || ""),
      getThreshold: () => game.settings.get(MODULE_ID, "encounterThreshold"),
      setThreshold: (n) => game.settings.set(MODULE_ID, "encounterThreshold", n),
      // How often the automatic crawl-round check runs (1 = every round).
      getCheckFrequency: () => game.settings.get(MODULE_ID, "encounterCheckFrequency"),
      setCheckFrequency: (n) => game.settings.set(MODULE_ID, "encounterCheckFrequency", n),
      // The roll table for a hex, { num?, terrain, zone?, features? }: its region's
      // printed column with day/night, moon and north/south resolved, else its
      // terrain's table, else the active table. Every encounter check uses it,
      // so Shadowdark Extras' hex fog can roll the same one. { hour } overrides the clock.
      tableForHex: (hex, opts) => tableForHex(hex, opts),
      // The players' own log of what they have met: a journal entry, a page a
      // region, written when an encounter is shown to them. false when none yet.
      openCodex: () => openCodex(),
    },
    // Battle maps for encounters (docs/plans/encounter-battle-maps.md). GM-only, except pick(),
    // which only asks. Each part loads on first use; all five return promises.
    encounterMaps: {
      // The flow the Battle map button runs: { enc, terrain, hex, choose }. `choose` opens the picker first.
      open: async (opts) => (await import("./encounter/battle-maps/battle-actions.mjs")).openBattleMap(opts),
      // The picker alone: { terrain, night, camping } -> { mapId, variant, night } | { sceneId } | null.
      pick: async (opts) => (await import("./encounter/battle-maps/battle-map-picker.mjs")).BattleMapPicker.pick(opts),
      // The battle in progress (set up or live), or null.
      current: async () => (await import("./encounter/battle-maps/encounter-battle.mjs")).BattleMaps.current(),
      // Bring the table to the battle in progress; { battleId } names another.
      bringTable: async (opts = {}) => {
        const { BattleMaps, id } = await battleInProgress(opts.battleId);
        return id ? BattleMaps.bringTable(id) : null;
      },
      // Send the table back to the travel map: { keep, label, battleId }.
      returnToTravel: async (opts = {}) => {
        const { BattleMaps, id } = await battleInProgress(opts.battleId);
        return id ? BattleMaps.returnToTravel(id, opts) : null;
      },
    },
    monsterCreator: {
      open: () => MonsterCreator.open(),
    },
    // Locally generated, GM-only copies of embedded monster Spell items. Source
    // Actors keep their embedded copies; attaching from the Creator makes a new
    // embedded copy on the destination NPC.
    monsterSpells: {
      listSources: () => listMonsterSpellSources({ game }),
      preview: (opts) => previewMonsterSpellLibrary({ ...(opts ?? {}), game }),
      refresh: (opts) => runMonsterSpellLibraryRefresh({ ...(opts ?? {}), game }),
    },
    // Monster token/portrait art — re-skin Shadowdark NPCs with art referenced
    // (never copied) from a locally-installed art module, default the licensed
    // dnd-monster-manual. See monster-art/monster-token-art.mjs.
    tokenArt: {
      // Full multi-source per-monster manager (Actors sidebar → "Monster Art").
      openManager: async () =>
        (await import("./monster-art/token-art-manager-app.mjs")).TokenArtManagerApp.open(),
      // Legacy single-source dialog (compendium overlay / re-skin / turn off).
      open: () => MonsterTokenArt.openDialog(),
      // Compendium-art overlay: skin EVERY future monster drag (GM). Generates
      // the shadowdark.monsters → art mapping and injects it (no relaunch).
      applyToCompendium: () => MonsterTokenArt.generateCompendiumMapping(),
      // Turn the compendium overlay back off (restore default art).
      restoreCompendium: () => MonsterTokenArt.disableCompendiumMapping(),
      // Re-skin already-placed monsters; pass { scene, actors, portraits, dryRun, minScore }.
      apply: (opts) => MonsterTokenArt.apply(opts),
      // Pure match: name → { token, portrait, score } | null (needs a file set).
      resolve: (name, sets, source, minScore) => MonsterTokenArt.resolveArt(name, sets, source, minScore),
      buildFileSets: (source) => MonsterTokenArt.buildFileSets(source),
      // Multi-source manager: catalog of all art sources + per-monster resolve.
      catalog: () => TokenArtCatalog.build(),
      // Full cross-source token library (every file) for the manual image browser.
      library: () => TokenArtCatalog.buildLibrary(),
      resolveCatalog: (cat) => TokenArtCatalog.resolve(cat),
      applyResolved: (table) => MonsterTokenArt.applyResolvedMapping(table),
    },
    // Bulk monster importer: paste a raw PDF statblock dump → preview/edit grid →
    // create NPC actors into the managed world compendium. See monster-importer-app.mjs.
    monsters: MonsterImporterAPI,
    mutator: {
      // Clone a bestiary/world actor, apply structurally authorized mechanics or
      // GM-adjudicated Features from validated IMPORTED matrix results, and
      // create a NEW world actor (source untouched). `resultRefs` are
      // { manifestId, tableUuid, resultId }
      // references — old static string ids throw a deprecation error before
      // anything is persisted. See monster-mutator.mjs.
      create: (baseUuid, resultRefs, customName = null) =>
        createMutatedActor(baseUuid, resultRefs, customName),
      createFromResults: (baseUuid, resultRefs, customName = null) =>
        createMutatedActor(baseUuid, resultRefs, customName),
      // Async: current locked/partial/ready/ambiguous/invalid state + dynamic
      // columns/results for the Generator and Make It Weird sets, read from the
      // GM's imported sde-tables matrices. See monster-table-runtime.mjs.
      catalog: () => monsterTableCatalog(),
    },
    loot: {
      // Generate a treasure hoard for a level and post a claimable loot card.
      // See loot-generator.mjs + loot-delivery.mjs.
      generateHoard: async (level, rolls = 1, tableUuid = null) => {
        const batch = await LootGenerator.generate(level, { rolls, tableUuid });
        if (batch.error === "no-table") {
          ui.notifications.warn(game.i18n.localize("SDE.notifications.noLootTable"));
          return null;
        }
        return LootDelivery.postCard(batch);
      },
      // Rewrite loot RollTables so their rows are real, draggable compendium
      // items (coins stay text). Pass a table, or omit to relink all loot
      // tables. See loot-catalog.mjs.
      linkTables: (table) => table
        ? LootCatalog.linkTableItems(table)
        : LootCatalog.linkLootTables(),
      open: async () => (await import("./loot/loot-generator-app.mjs")).LootGeneratorApp.open(),
      openSetup: async () => (await import("./loot/loot-setup-app.mjs")).LootSetupApp.open(),
      // Resolve one loot-row text against every installed Item pack (A7).
      // Exact/alias only; returns the reason, so an ambiguous row is
      // distinguishable from an unmatched one. See loot-resolution.mjs.
      resolve: async (text) => LootLinker.resolveLootItem(text, await LootLinker.buildItemIndex()),
      // Stable identity + replace-always reconciliation for generated Items in
      // the managed Items pack. `plan` is pure and writes nothing; `reconcile`
      // applies it. GM-only. See shared/generated-items.mjs.
      generated: {
        identity: (source, name) => generatedItemId(source, name),
        plan: async (desired, { source = "" } = {}) => {
          const pack = findSuitePack("sde-items");
          if (!pack) return null;
          return planGeneratedItems({
            desired,
            existing: (await pack.getDocuments()).map((d) => d.toObject()),
            packCollection: pack.collection,
            source,
          });
        },
        reconcile: async (desired, { source = "" } = {}) => {
          if (!game.user?.isGM) { ui.notifications?.warn(game.i18n.localize("SDE.notifications.reconcileGmOnly")); return null; }
          const pack = await ensureLootPack();
          return pack ? reconcileGeneratedItems(pack, desired, { source }) : null;
        },
      },
    },
    // Shared preview-first shell for the future NPC and Rival Crawlers
    // generators. Generator rules and document writes stay behind its adapter
    // seam; opening the shell alone performs no persistence.
    forgeLoot: {
      open: async (opts = {}) => (await import("./forge-loot/forge-loot-app.mjs")).ForgeLootApp.open(opts),
    },
    forge: {
      open: async () => (await import("./magic-forge/magic-forge-app.mjs")).MagicForgeApp.open(),
      // Read-only Phase-1 Core magic-item table catalog: live readiness derived
      // from the GM's OWN imported sde-tables, plus import-seed builders and set
      // metadata. No persistent raw-prose API — result text is only ever the
      // GM's own imported content, read live at call time.
      catalog: () => magicCatalog(),
      sets: () => MAGIC_SET_DEFS,
      buildSetSeed: (setKey) => magicBuildSetSeed(setKey),
      buildChildSeed: (manifestId) => magicBuildChildSeed(manifestId),
    },
    // Party XP (standalone GM tool). Tag an item with an XP value (or type a
    // flat amount) and award it in full to every selected party member —
    // Shadowdark RAW treasure/quest XP. See party-xp.mjs.
    partyXp: {
      open: (opts) => PartyXP.open(opts),
      // Award `amount` XP to each actor in actorIds (default: the whole party).
      award: (amount, opts) => PartyXP.award(amount, opts),
      // Tag a party-XP value onto an item so the tool reads it back later.
      assignToItem: (item, xp) => PartyXP.assignToItem(item, xp),
      // Resolve an item's XP: tagged value wins, else loot-quality score.
      xpOfItem: (item) => PartyXP.xpOfItem(item),
    },
    party: { list: () => Party.list(), members: (ref, opts) => Party.members(ref, opts), selected: () => Party.selected(),
      select: (ref) => Party.select(ref), open: (ref) => PartyApp.open(ref), adopt: (ref) => Party.adopt(ref),
      add: (ref, uuid) => Party.add(ref, uuid), remove: (ref, uuid) => Party.remove(ref, uuid),
      movement: (ref, action) => requestMovement(ref, action), configureMovement, movementStatus },
    camping: { open: (ref) => PartyApp.open(ref, "camping") },
    carousing: { open: (ref) => PartyApp.open(ref, "carousing"), isOpen: carousingOpen,
      state: (ref) => carousingOf(Party.get(ref)), request: (ref, action, data) => requestCarousing(Party.get(ref), action, data) },
    tables: {
      all: () => TableRegistry.all(),
      byGroup: (g) => TableRegistry.byGroup(g),
      lootTables: () => TableRegistry.lootTables(),
      encounterTables: () => TableRegistry.encounterTables(),
      groups: () => TableRegistry.groups(),
      organize: (opts) => TableRegistry.organize(opts),
      // The importer's front door is always the quick guide; once the world has imported, its first page also opens
      // Maps for this world, and its Advanced importer link the hub (openWizard and openHub reach either directly).
      openImporter: async () => (await import("./importer/wizard/wizard-app.mjs")).ImportWizardApp.open(),
      // File the journals and scenes the importer made into folders for their books (GM only).
      organizeWorld: async () => (await import("./importer/world-folders.mjs")).organizeWorld(),
      openWizard: async () => (await import("./importer/wizard/wizard-app.mjs")).ImportWizardApp.open(),
      // Importer hub — 4-tab shell (Import / Tables / Monsters / Items).
      // Back-compat: legacy tab="dashboard" maps to "tables"; retired
      // "journal"/"scenes" tabs coerce to Import; seed forces Import tab.
      openHub: async (tab, seed) =>
        (await import("./importer/importer-hub-app.mjs")).ImporterHubApp.open(
          (!tab || tab === "dashboard") ? "tables" : tab,
          seed,
        ),
      // Dedicated Class Importer — classes have their own guided workspace
      // (body → roll tables → titles) instead of the generic paste box.
      openClassImporter: async () => {
        const { ClassImporterApp } = await import("./importer/char-content/class-importer-app.mjs");
        return ClassImporterApp.open();
      },
      // Dedicated Spell Importer — organizes spells by Class → Tier → Alignment
      // and tags them (system.class + tier + the shadowdark-extras alignment flag).
      openSpellImporter: async () => {
        const { SpellImporterApp } = await import("./importer/spells/spell-importer-app.mjs");
        return SpellImporterApp.open();
      },
      // Enrich an imported table to the Ruins standard: encounter -> monster
      // @UUID links + [[/r]] counts; treasure -> real compendium items.
      enrich: (uuid, kind) => TableEnricher.enrich(uuid, kind),
      // Re-link EVERY sde-tables doc to imported monsters/items (REQ-24
      // sweep). GM-only, idempotent, link-preserving.
      relinkAll: () => TableEnricher.sweepPack(),
    },
    // Merchant Shop (ported from Vagabond Crawler). GM opens the shop for all
    // players; buy/sell against actor coins, transaction log, optional gamble.
    merchant: {
      open: (opts) => MerchantShop.open(opts),
      close: () => MerchantShop.close(),
      openLocally: () => MerchantShop.openLocally(),
      getLog: () => MerchantShop.getLog(),
      clearLog: () => MerchantShop.clearLog(),
    },
    // Session Recap — per-session loot/XP/combat/merchant/encounter tracker
    // tied to the crawl lifecycle, with a Discord-markdown export. See
    // session-recap.mjs.
    recap: {
      open: () => SessionRecap.open(),
      getData: () => SessionRecap.getData(),
      formatForDiscord: () => SessionRecap.formatForDiscord(),
      isActive: () => SessionRecap.isActive(),
    },
    // Downtime — the between-crawls activity window (carousing, training,
    // research). Ships the mechanical skeleton only; outcome text is unlocked
    // per source from the GM's own book. See downtime-app.mjs.
    downtime: {
      open: async () => (await import("./downtime/downtime-app.mjs")).DowntimeApp.open(),
      // Table session: the GM opens downtime for the whole party, each player
      // picks their own activity and rolls their own dice.
      startSession: (sourceSlug) => DowntimeSession.start(sourceSlug),
      endSession: () => DowntimeSession.end(),
      lockRolls: () => DowntimeSession.setPhase("roll"),
      releaseRolls: () => DowntimeSession.setPhase("select"),
      sessionState: () => foundry.utils.deepClone(DowntimeSession.state),
      // Whether a downtime session is open, read fresh: Extras' carousing waits for it (#198).
      isOpen: () => DowntimeSession._read().active,
    },
    // Renown — the Western Reaches fame track (p233). The number itself is the
    // SYSTEM's field (`system.renown`); this is the single write path plus the
    // band ladder that the reaction roll and the downtime window read.
    renown: {
      // GM award / dock dialog, which doubles as the party renown roster.
      open: (opts) => Renown.openDialog(opts),
      // The one write path. GM-only; logs to the Session Recap and posts a card.
      award: (args) => Renown.award(args),
      // Set renown to the book's starting value (the character's CHA modifier).
      seedFromCha: (actor, opts) => Renown.seedFromCha(actor, opts),
      // The same seed, but only if this character is still owed one. What the
      // `renownOnCreate` setting fires on a new character; pass force to re-seed.
      maybeSeedFromCha: (actor, opts) => Renown.maybeSeedFromCha(actor, opts),
      // Reads: value, band ({key,label,bonus,note}), bonus (0–3).
      valueOf: (actor) => Renown.valueOf(actor),
      bandOf: (actor) => Renown.bandOf(actor),
      bonusOf: (actor) => Renown.bonusOf(actor),
      // Party roster, highest renown first.
      party: () => Renown.party(),
      // The permanent per-character ledger, and the whole party's grouped by
      // the player who owned the character when each change was made.
      history: (actor) => Renown.history(actor),
      historyByPlayer: () => Renown.historyByPlayer(),
    },
    // Dying (core p.89) with Deadly and Fatality (p.111). Reads for anyone;
    // every write is the active GM's (another GM's call is relayed), except
    // `stabilize({ by })`, whose INT check the helper's owner rolls and whose
    // card the active GM reads.
    dying: {
      isDying: (actor) => Dying.isDying(actor),
      timer: (actor) => Dying.timer(actor),
      state: (actor) => Dying.dyingState(actor),
      stabilize: (actor, opts) => Dying.stabilize(actor, opts),
      rise: (actor) => Dying.rise(actor),
      adjust: (actor, delta) => Dying.adjust(actor, delta),
      setConscious: (actor, conscious) => Dying.setConscious(actor, conscious),
      STATUS: Dying.DYING_STATUS,
      KEYS: { ...Dying.DYING_KEYS },
    },
    // Pit Fighting — CS2's bouts (pgs 20–24). Mechanics only: the venue, twist,
    // prize and foe text all come from RollTables the GM imports from their own
    // book, and the window names any that are missing instead of inventing them.
    pitFighting: {
      // The bout roller (GM only). Lazy — nothing loads until it is opened.
      open: async () => (await import("./pit-fighting/pit-fighting-app.mjs")).PitFightingApp.open(),
      // Headless set-up: rolls venue / stakes / twist, picks the encounter table
      // and reads what it can out of the imported tables.
      setUpBout: async (args) =>
        (await import("./pit-fighting/pit-fighting-app.mjs")).PitFighting.setUpBout(args),
      // Award a bout's fame; routes through Renown.award, so it is logged there.
      awardFame: async (args) =>
        (await import("./pit-fighting/pit-fighting-app.mjs")).PitFighting.awardFame(args),
    },
    // Regional Training — the GM Guide's 21 trainers. Same sealed-content
    // contract as pit fighting: the module ships the trainers, the pages and
    // what each benefit DOES, and reads the book's own wording out of the
    // "<Topic> Training Benefits" table the GM imported from their own copy.
    // Every benefit lands on the character as a Talent, mechanical or not.
    training: {
      // The trainer window. Lazy — nothing loads until it is opened.
      open: async (opts) => (await import("./training/training-app.mjs")).TrainingApp.open(opts),
      // Headless grant, for a macro or another module: teaches one d4 face and
      // enforces the book's "once each" against the character's own Talents.
      grant: async (actor, trainer, roll, choice = null) =>
        (await import("./training/training-grant.mjs")).grantBenefit(actor, trainer, roll, choice),
      // Which faces this character has already been taught by one trainer.
      taught: async (actor, trainer) =>
        (await import("./training/training-grant.mjs")).takenRolls(actor, trainer),
      // Read the 21 trainer spreads out of the GM's own registered GM Guide
      // PDF and file each one as a journal entry: who they are, and the four
      // TASKS that must be completed before a benefit is on offer. Identity is
      // a flag, so re-running updates in place and never duplicates.
      importJournals: async (opts) =>
        (await import("./training/training-journal.mjs")).importTrainerJournals(opts),
    },
    // 1.5.0 — additive: hex maps. The Hex Tagger reads the active hex scene's
    // background cell by cell and stores the GM's terrain tags on the scene;
    // datasets go to Shadowdark Extras' hexcrawl builder or download as JSON.
    // Nothing from a published map ships with the module (docs/plans/hex-map-dataset.md).
    owns: (feature, target) => (feature === "hex.fog" && ownsHexFog(target)) || (feature === "hex.tooltip" && ownsHexData(target))
      || (feature === "hex.baked" && ownsBakedMap(target)),
    hexMaps: {
      fog: HexFog,
      explorer: HexExplorer,
      records: HexRecords,
      adopt: adoptHexScene,
      isAdopted: isHexAdopted,
      // 1.31.0 — plain ground under keyed hexes, so a baked map has no hole where a hidden location stands.
      fillKeyedGround,
      removeKeyedGround,
      // The published hex number (1403 = column 14, row 03) of the cell at a Foundry
      // offset {i, j} on a scene the Hex Tagger has numbered, or null in the frame
      // around the map. Synchronous: Shadowdark Extras' Map Coordinates asks for
      // thousands of cells in one pass, so its numbers are the tagger's.
      numberAt: (offset, scene) => hexNumberAt(offset, scene),
      // Does the scene carry a numbering at all? Tells "off the map" from "never numbered".
      hasNumbering: (scene) => hasHexNumbering(scene),
      // The contact-sheet tagger for the active scene (GM only). Lazy.
      openTagger: async (opts) => (await import("./hex-map/hex-tagger-app.mjs")).HexTaggerApp.open(opts),
      // Make the viewed Western Reaches A0 scene playable: numbered, keyed, pinned, handed to Extras (GM only).
      makePlayable: async () => (await import("./hex-map/hex-tagger-app.mjs")).HexTaggerApp.makePlayable(),
      // The active scene's tags drawn on the map for review; toggles (GM only).
      showTags: async (opts) => (await import("./hex-map/tag-overlay.mjs")).HexTagOverlay.toggle(opts),
      // Pick a terrain once, then paint the hexes that have it wrong (GM only).
      brush: async () => (await import("./hex-map/hex-brush-app.mjs")).HexBrushApp.open(),
      // Read the print's region borders onto the active scene. The Hex map
      // from image flow runs this itself; this re-runs it on an older map.
      scanRegions: async () => (await import("./hex-map/hex-tagger-app.mjs")).HexTaggerApp.scanRegions(),
      // Every hex's region on the active scene, in one read.
      regions: async () => {
        const m = await import("./hex-map/hex-region.mjs");
        return m.nameComponents(m.sceneRegions(), await m.sceneSeeds()).byNum;
      },
      // Which region is a hex in? The book's own word when the hex is keyed,
      // the nearest keyed hex's region otherwise (hex-region.mjs says how well
      // that holds). Pass { seeds } from regionSeeds() when asking about many.
      regionOf: async (num, opts) => (await import("./hex-map/hex-region.mjs")).regionOf(num, opts),
      // The keyed hexes every region answer is made from, loaded once: the rows of the scene's own book
      // ({ scene } defaults to the viewed one; a scene no book claims has none).
      regionSeeds: async (opts) => (await import("./hex-map/hex-region.mjs")).sceneSeeds(opts?.scene),
      // The master Key Locations journal of an already-imported book ("GMWR"), rebuilt from the regions
      // filed in the Journals pack. Reads no PDF and leaves the regions' pages alone (GM only).
      buildKeyIndex: async (src) => (await import("./importer/hex/key-location-index.mjs")).buildKeyLocationIndex(src),
      // Pan the viewed scene to a published hex number, as a hex link in a journal does.
      goto: async (num, src) => (await import("./hex-map/hex-goto.mjs")).gotoHex(num, src),
      // Pure builder for the Extras dataset from drafts, keyed rows and tags.
      buildDataset: async (args) => (await import("./importer/hex/hex-dataset.mjs")).buildHexDataset(args),
      // Dev check: what a first-time user would get on a map you have verified,
      // with no tags of their own. The one number that says whether a change to
      // the module helps somebody who has never used it. Ships no data.
      benchmark: async (opts) => (await import("./hex-map/hex-tagger-app.mjs")).benchmarkFirstRun(opts),
      // Dev check: how well does the model tell THIS map's terrains apart,
      // judged only by the hexes the GM tagged? Run it before and after a
      // change to the classifier or the legend. Ships no data.
      score: async () => (await import("./hex-map/hex-tagger-app.mjs")).scoreSceneModel(),
      // Dev check: score the active scene's tags against a truth CSV
      // (hex_id + tags or terrain_tags). Ships no data; the CSV is the GM's.
      compare: async (csvText, opts) => (await import("./hex-map/hex-tagger-app.mjs")).compareSceneTags(canvas?.scene, csvText, opts),
      // Dataset from a filed crawl entry (journals pack), then hand-off or download.
      handoff: async (entryOrDataset) => {
        const h = await import("./importer/hex/hex-handoff.mjs");
        const ds = entryOrDataset?.pages ? h.datasetFromEntry(entryOrDataset) : entryOrDataset;
        return h.handoffDataset(ds);
      },
      // Write hex details onto a hexcrawl scene Extras already built, instead
      // of rebuilding it and losing the scene's tokens, pins and fog progress.
      // Repaints the tiles to match unless { repaint: false }. Defaults to the
      // active scene. Given crawl entries (one, several, or [] for zones only),
      // every hex also gets its region as zone + zoneColor from the print's
      // border scan: { regionScene } names the print when the world has more
      // than one scanned scene. A target scene that resolves a print of a different book than that scan gets no
      // zones (the names would be another book's); the result then carries zonesSkipped: { target, scan }.
      importDetails: async (entriesOrDataset, sceneId, opts = {}) => {
        const h = await import("./importer/hex/hex-handoff.mjs");
        const target = sceneId ?? canvas?.scene?.id;
        const x = entriesOrDataset;
        // The scan's names are its book's: a target of another book gets none, and `zonesSkipped` says so. A
        // regionScene the GM names is their own choice of scan and is not second-guessed.
        const ds = (Array.isArray(x) || x?.pages)
          ? await h.detailsDataset(x, opts.regionScene ?? target, { target: opts.regionScene ? undefined : target }) : x;
        const out = await h.importDatasetRecords(target, ds, opts);
        return ds?.zonesSkipped ? { ...out, zonesSkipped: ds.zonesSkipped } : out;
      },
    },
    // 1.6.0 — additive: stat damage. One Active Effect per damaged ability,
    // nothing on the sheet until it happens. Shadowdark Extras' rests heal it
    // (all on a normal rest, { perAbility: 1 } in Grinder Mode).
    statDamage: {
      apply: (actor, ability, amount) => StatDamage.apply(actor, ability, amount),
      heal: (actor, opts) => StatDamage.heal(actor, opts),
      of: (actor) => StatDamage.of(actor),
    },
    // 1.29.0 — additive: temporary hit points. One pool per actor in front of HP: damage spends it first and
    // HP is never raised past its maximum. Temp HP do not stack (a grant replaces the pool only when larger).
    tempHp: {
      of: (actor) => tempHpOf(actor),
      set: (actor, value, opts) => setTempHp(actor, value, opts),
      grant: (actor, value, opts) => giveTempHp(actor, value, opts),
    },
    // 1.23.0 — additive: the Trouble tracker (#193): the weekly check, and troubles counting down on the world clock.
    troubles: {
      check: (opts) => Troubles.check(opts),
      stir: (opts) => Troubles.stir(opts),
      list: () => Troubles.list(),
      undiscovered: () => Troubles.undiscovered(),
      discover: (idOrUuid, discovered) => Troubles.discover(idOrUuid, discovered),
      promote: (idOrUuid) => Troubles.promote(idOrUuid),
    },
    // 1.24.0 — additive: rumors (#190). Give rumors (GM) and read the Rumors
    // Heard ledger (anyone; Shadowdark Extras' party sheet calls heard() bare).
    // 1.37.0 — additive: tell() and pick(), a rumor the GM wrote or rows the GM chose (#598).
    rumors: {
      give: (opts) => Rumors.give(opts),
      tell: (opts) => Rumors.tell(opts),
      pick: (opts) => Rumors.pick(opts),
      heard: (opts) => Rumors.heard(opts),
    },
    // 1.7.0 — additive: the Quest Log. One world journal per quest; reads are
    // filtered to what the calling user may see, writes are the GM's.
    // `shadowdark-enhancer.questsChanged` fires on every client after a change.
    quests: {
      open: () => openQuestLog(),
      list: (filter) => Quests.list(filter),
      get: (id) => Quests.get(id),
      create: (data) => Quests.create(data),
      setStatus: (id, status) => Quests.setStatus(id, status),
    },
    // 1.10.0 — additive: rules data (#195). The tables the Western Reaches books
    // consult rather than roll, from the `rulesData` world setting the Rules
    // data window fills (import from the GM's own PDF, or by hand). Synchronous;
    // nothing ships, so an unfilled value is null. A map besides the Western
    // Reaches can have a ruleset of its own; these answer for the party's
    // travel scene, or the scene being viewed, and read the default ruleset
    // for a scene that names none.
    rules: rulesApi(() => storedRulesFor(rulesScene())),
  };
});

// Quench regression batches (dev installs only). Lazy: nothing loads unless
// the Quench module is active and fires quenchReady. test/ never ships in the
// release zip, so on a released install the import 404s and the catch no-ops.
Hooks.on("quenchReady", async (quench) => {
  const batches = [
    ["../test/quench/combat-state.batch.mjs",         "registerCombatStateBatch"],
    ["../test/quench/importer-roundtrip.batch.mjs",   "registerImporterRoundtripBatch"],
    ["../test/quench/merchant-transaction.batch.mjs", "registerMerchantTransactionBatch"],
    ["../test/quench/movement-rollback.batch.mjs",    "registerMovementRollbackBatch"],
    ["../test/quench/creator-update.batch.mjs",       "registerCreatorUpdateBatch"],
    ["../test/quench/gear-currency.batch.mjs",        "registerGearCurrencyBatch"],
    ["../test/quench/settings-contract.batch.mjs",    "registerSettingsContractBatch"],
    ["../test/quench/temp-hp-stat-damage.batch.mjs",  "registerTempHpStatDamageBatch"],
  ];
  for (const [path, fn] of batches) {
    try {
      const mod = await import(path);
      mod[fn](quench);
    } catch (err) {
      console.debug(`${MODULE_ID} | Quench batch ${path} not available (expected on a release install)`, err);
    }
  }
});

// Encounter battle maps. Each registration loads its file with a dynamic import in a try of its own:
// a missing file, or a registration that throws, is logged and the other still runs. That is all this guards:
// overland-bar.mjs and encounter-draw.mjs import battle-actions.mjs and its core statically.
async function wireBattleMaps(name, load) {
  try {
    (await load())[name]();
  } catch (err) {
    console.error(`${MODULE_ID} | encounter battle maps: ${name} failed:`, err);
  }
}

// The preload readout answers on EVERY client (a player's computer does the loading), and it must be listening before
// Foundry replays the socket events it buffered while the game loaded: that replay is the last step before `ready`
// (Game#activateSocketListeners, client/game.mjs), and the server announces a user the moment their socket opens, so
// the request the GM's client sends a player who joins mid-preload reaches them during that load. A listener added at
// `ready` would miss it. Registering reads no setting and no user (only a message that arrives does), so `setup` is
// early enough and safe. The import starts now, at module load, so the file has landed long before `setup`. A message
// that arrives after the listener and before the replay is delivered twice (live, then replayed): the player's loop
// takes each request once, ignoring a repeat while it runs and re-sending how it ended once it has finished, so the
// repeat starts no second loop.
const preloadSocket = import("./encounter/battle-maps/encounter-preload.mjs");
preloadSocket.catch(() => {}); // not an unhandled rejection: wireBattleMaps logs it when `setup` awaits it
Hooks.once("setup", () => wireBattleMaps("registerPreloadSocket", () => preloadSocket));

// Liar's Dice tables talk over the module's socket channel, and a person may open one while another is still loading, so
// the listener goes in at `setup` for the same reason as the preload one above. It reads nothing but the message; the
// file that acts on it (and holds the table logic) is loaded only when a message arrives or the games window is used.
Hooks.once("setup", () => {
  game.socket.on(`module.${MODULE_ID}`, (msg, senderId) => {
    if (msg?.action === "liars") import("./town/liars-dice-live.mjs").then((m) => m.onLiarsMessage(msg, senderId)).catch((err) => console.error(`${MODULE_ID} | liar's dice`, err));
  });
  Hooks.on("userConnected", (user, active) => {
    if (!active) import("./town/liars-dice-live.mjs").then((m) => m.onUserGone(user.id)).catch(() => {});
  });
});

Hooks.once("ready", () => {
  console.log(`${MODULE_ID} | ready`);
  applyTabFont();
  // Renown's level-up watcher. GM clients only; the award itself is gated to
  // the single ACTIVE GM inside, so the always-on Bridge client cannot make it
  // fire twice.
  Renown.init();
  // Guarantee the system's "Searching Distant Lands…" loading spinner is never
  // orphaned when an Item sheet's getData() throws (e.g. a transient failure in
  // the compendium-scan path right after importing a class) — see
  // loading-dialog-guard.mjs. Installed at ready when shadowdark.apps/sheets are
  // available; sheets can't open before ready anyway.
  installLoadingDialogGuard();
  // Foundry-conventional API discovery point + interop ready signal (REQ-26).
  const mod = game.modules.get(MODULE_ID);
  if (mod) mod.api = game.shadowdarkEnhancer;
  Hooks.callAll("shadowdarkEnhancer.ready", game.shadowdarkEnhancer);
  // Surface our enhanced spells in SDX's Medkit so already-learned copies can be
  // updated to the automated versions. SDX sets its api during its own `ready`
  // hook, which may fire after ours, so poll briefly. No-op if SDX isn't present.
  (function registerMedkitPack(tries = 0) {
    const api = game.modules.get("shadowdark-extras")?.api;
    if (api?.registerMedkitPack) { api.registerMedkitPack("world.spells"); return; }
    if (game.modules.get("shadowdark-extras")?.active && tries < 20) {
      setTimeout(() => registerMedkitPack(tries + 1), 250);
    }
  })();
  CrawlState.init();
  // The hex-number links of the master Key Locations journal.
  import("./hex-map/hex-goto.mjs").then((m) => m.registerHexGoto()).catch((err) => console.error(`${MODULE_ID} | hex links`, err));
  registerOverland();
  // The calendar's journal lines, and the campaign start date on a world still at year 0.
  registerCalendar();
  // The Western Reaches A0 on a scene not numbered yet: offer to make it playable, once.
  registerA0Prompt();
  // The sidebar rendered during setup, before the line above read the saved
  // crawl state, so the tracker tab's rail button is still hidden on a world
  // reloaded mid-crawl. Re-evaluate it now that the state is real.
  refreshTracker();
  registerHiddenSync();
  registerTurnSkip();
  // Up next, pan to turn, the combat splash and the GM's combat table options (ideas from Roll Call).
  registerTurnCallouts();
  registerVsScreen();
  registerCombatTableOptions();
  // Seed the char-builder Name/Trinket table sources from the legacy boolean
  // settings (one-shot, GM-only). Fire-and-forget — errors log inside.
  ClassAbilityUses.init();
  MovementTracker.init();
  registerMountedTokens();
  CrawlStrip.init();
  luckRerollInit();
  blitzInit();
  hunterInit();
  pulpInit();
  Dying.init();
  spellMishapInit();
  prayerRollInit();
  tempHpFieldInit();
  scavengerInit();
  Parry.init();
  Taunt.init();
  StatDamage.init();
  StatRiders.init();
  CrawlBar.init();
  // The travel bar, for everyone, while travelling on a hex map (#234).
  TravelBar.init();
  // Outdoor scenes follow the sun, the moon and the weather (#235).
  registerSky();
  // The posted encounter card's Battle map button is the GM's, and it loses nothing by waiting for `ready`.
  // (The preload socket is wired at `setup`, above.)
  wireBattleMaps("registerBattleChatButtons", () => import("./encounter/battle-maps/battle-actions.mjs"));
  // A GM who reloads with a battle staged gets the players' readout back: it lived in the page they just reloaded.
  if (game.user.isGM) wireBattleMaps("resumeBattleReadout", () => import("./encounter/battle-maps/encounter-battle.mjs"));
  // If the GM enabled the monster compendium-art overlay, inject it now so every
  // monster drag carries the referenced art (all clients; GM-only settings write).
  MonsterTokenArt.initCompendiumArt();
  LootDrops.init();
  NpcInventory.init();
  ItemDrops.init();
  // Token HUD "adjust monster level" button (GM-only, NPC tokens).
  registerQuickAdjustHUD();
  MerchantShop.init();
  // Seed the two shipped default merchants (Base / Western Reaches). GM-only,
  // idempotent; fills in the WR merchant once its item pack is present.
  if (game.user.isGM) MerchantShop.seedDefaultMerchants();
  SessionRecap.init();
  // Downtime sessions: sync listener, GM query handler, announcement-card
  // wiring. Runs on EVERY client (players included) — players need the listener
  // for the state nudge and the card button. The raw socket carries only the
  // payload-free nudge; every player action that mutates world state arrives as
  // an authenticated user query, so the GM knows who asked.
  DowntimeSession.init();
  checkCoexistence();
  if (game.user.isGM && !game.settings.get(MODULE_ID, "lootSetupSeen")) {
    const bound = boundCount(game.settings.get(MODULE_ID, "lootTierTables") ?? {});
    if (bound < 4) {
      ui.notifications.info(game.i18n.localize("SDE.notifications.lootSetup"));
    }
    game.settings.set(MODULE_ID, "lootSetupSeen", true);
  }
  // Repair encounter-source lists that name a compendium the Shadowdark system
  // has since renamed (4.x: shadowdark.bestiary → shadowdark.monsters). Changing
  // the registered default only fixes worlds that never toggled the Browse tab's
  // source pills; a world that DID toggle them has a stored array still naming
  // the old pack, which resolves to nothing and silently browses one dead source.
  // Idempotent and silent — after the first repair migrateEncounterSources
  // returns null, so this costs one settings read per load. Guarded to the single
  // active GM because it writes a world setting.
  if (isActiveGM()) {
    // #187: a world with the ancestry d100 imported and no builder table yet.
    import("./importer/tables/table-importer.mjs").then((m) => m.adoptImportedAncestryTable())
      .catch((err) => console.error(`${MODULE_ID} | ancestry table adoption failed:`, err));
    try {
      const migrated = migrateEncounterSources(game.settings.get(MODULE_ID, "encounterSources"));
      if (migrated) {
        game.settings.set(MODULE_ID, "encounterSources", migrated);
        console.log(`${MODULE_ID} | encounter sources migrated to renamed system packs:`, migrated);
      }
    } catch (err) {
      console.error(`${MODULE_ID} | encounter-source migration failed:`, err);
    }
  }
  // Every user is told what the update changed, once per version (whats-new.mjs) — players too, so
  // this sits outside the GM-only block below. Read before any timer fires: the backfill stamps
  // `backfillVersion`, and a stamped world is what tells an update from a fresh install.
  const ranBefore = !!game.settings.get(MODULE_ID, "backfillVersion");

  // One timer, so an update shows one dialog at a time: the what's-new window
  // for every user, then the importer prompts for the active GM only.
  // A release grows the import library — a book, a bestiary, a hundred table
  // rows — and a GM who already imported what they own would never find out.
  // Once per module version (the census is not cheap), diff the library
  // against what this world last saw and ASK whether they want the new
  // material, opening the hub on it if they say yes. Gated to the single
  // active GM because it stamps a world setting; every other GM reads the
  // badges it leaves in the Manage tree.
  setTimeout(async () => {
    try {
      const { checkWhatsNew, SEEN_SETTING } = await import("./shared/whats-new.mjs");
      await checkWhatsNew({
        version: String(game.modules.get(MODULE_ID)?.version ?? ""),
        seen: game.settings.get(MODULE_ID, SEEN_SETTING),
        history: ranBefore,
        write: (value) => game.settings.set(MODULE_ID, SEEN_SETTING, value),
      });
    } catch (err) {
      console.error(`${MODULE_ID} | what's new failed:`, err);
    }
    if (!isActiveGM()) return;
    try {
      const { checkImporterNews, promptImporterUpdate, checkFirstImport, CATALOG_SETTING, ASKED_SETTING } =
        await import("./importer/importer-hub-news.mjs");
      // A world that has imported nothing yet is not told "new content": all of it is new to them.
      // It is told to run the quick wizard first instead (once per version, below).
      const { wizardFirst } = await import("./importer/wizard/wizard-app.mjs");
      const version = String(game.modules.get(MODULE_ID)?.version ?? "");
      const first = wizardFirst();
      await checkImporterNews({
        version,
        read: () => game.settings.get(MODULE_ID, CATALOG_SETTING),
        write: (value) => game.settings.set(MODULE_ID, CATALOG_SETTING, value),
        announce: first ? () => {} : promptImporterUpdate,
      });
      await checkFirstImport({
        version, first,
        read: () => game.settings.get(MODULE_ID, ASKED_SETTING),
        write: (value) => game.settings.set(MODULE_ID, ASKED_SETTING, value),
      });
    } catch (err) {
      console.error(`${MODULE_ID} | importer news check failed:`, err);
    }
  }, 2500);

  // Monster Spell upkeep: the legacy-pack consolidation (#54) every activation,
  // and the Core + managed Enhancer Actors refresh once per module version
  // (#75). Both write, so both are gated to the single active GM checked at fire
  // time — see monster-spell-update-gate.mjs for the rule that the version stamp
  // advances only after a complete successful refresh, and for why a failed
  // consolidation defers the refresh while the retired pack still holds content.
  if (game.user.isGM) {
    setTimeout(() => {
      runMonsterSpellUpdateGate({ game }).catch(err => {
        console.error(`${MODULE_ID} | Monster Spell update gate failed:`, err);
      });
    }, 1000);

    // #167: worlds that imported WR patron boon tables before 0.18 hold them
    // under the old "<God> Boons" name and have no Patron Items. Rename to the
    // system's "Patron Boons: <God>" and create the Items. Idempotent and cheap
    // (one index read when nothing is imported), so no version stamp.
    setTimeout(async () => {
      if (!isActiveGM()) return;
      try {
        const { backfillPatronItems } = await import("./importer/tables/patron-items.mjs");
        const r = await backfillPatronItems();
        if (r.renamed || r.linked) console.log(`${MODULE_ID} | patrons: renamed ${r.renamed} boon table(s), linked ${r.linked} Patron Item(s)`);
      } catch (err) {
        console.error(`${MODULE_ID} | patron backfill failed:`, err);
      }
    }, 1500);

    // Hex pages filed before the importer reflowed them keep one paragraph per
    // printed line. Rewrite them in place, once per world (hexReflowDone): a
    // fresh import has the same shape and must never be merged.
    setTimeout(async () => {
      if (!isActiveGM()) return;
      try {
        const { reflowLegacyHexPages } = await import("./importer/hex/hex-commit.mjs");
        await reflowLegacyHexPages();
      } catch (err) {
        console.error(`${MODULE_ID} | hex page reflow failed:`, err);
      }
    }, 2000);

    // When the module version changes, quietly bring already-imported monsters
    // up to fresh-import fidelity. The version stamp advances only on success.
    // Keep a completion promise so the E2 text pass cannot race this legacy
    // full-fidelity worker: that worker rebuilds system.notes and embedded Items
    // from a draft and could otherwise put plain text back after E2 enriched it.
    let legacyBackfillDone = Promise.resolve(true);
    const cur = String(game.modules.get(MODULE_ID)?.version ?? "");
    if (cur && game.settings.get(MODULE_ID, "backfillVersion") !== cur) {
      legacyBackfillDone = new Promise((resolve) => {
        setTimeout(async () => {
          // Guard to the SINGLE active GM (game.users.activeGM), same as the
          // spell↔class sweep below: this writes to a compendium pack and then
          // stamps a world setting, so several GMs online would otherwise run it
          // concurrently. Checked at fire time, not at `ready` — activeGM can
          // differ five seconds later.
          if (!isActiveGM()) {
            // Nothing was attempted on this client. That is a legitimate no-op;
            // E2 has its own active-GM gate and may make the same decision.
            resolve(true);
            return;
          }
          try {
            const { backfillTargets } = await import("./importer/monsters/monster-backfill.mjs");
            const result = await backfillTargets({ scope: "pack", dryRun: false });
            if (!result || !Array.isArray(result.failed) || result.failed.length > 0) {
              console.error(`${MODULE_ID} | auto-backfill did not complete:`, result);
              resolve(false);
              return;
            }
            if (result?.changed?.length) {
              ui.notifications.info(game.i18n.format("SDE.notifications.monstersUpgraded", { count: result.changed.length }));
            }
            await game.settings.set(MODULE_ID, "backfillVersion", cur);
            resolve(true);
          } catch (err) {
            console.error(`${MODULE_ID} | auto-backfill after update failed:`, err);
            // Preserve the failure for the dependent E2 consumer. Its
            // missing-only pass must wait for the legacy worker to be healthy;
            // otherwise the next activation's legacy rebuild can erase E2's
            // markup while E2's own stamp falsely says it is current.
            resolve(false);
          }
        }, 5000);
      });
    }
    // E2: fill only missing monster-context markup in managed Enhancer Actors.
    // A6 owns the active-GM/version gate and per-document retry report; this
    // consumer owns its independent stamp and transform policy. Awaiting the
    // legacy worker above keeps its full draft rebuild from racing these writes.
    setTimeout(async () => {
      try {
        const { runMonsterTextBackfillAfterLegacy } = await import("./importer/monsters/monster-text-backfill.mjs");
        const result = await runMonsterTextBackfillAfterLegacy({ game, legacyBackfillDone });
        if (result?.status === "completed" && result.applied?.length) {
          ui.notifications.info(game.i18n.format("SDE.notifications.monsterTextEnriched", { count: result.applied.length }));
        } else if (result?.status === "failed") {
          console.error(`${MODULE_ID} | automatic monster text backfill did not complete:`, result);
        }
      } catch (err) {
        console.error(`${MODULE_ID} | automatic monster text backfill failed:`, err);
      }
    }, 5000);
    // E3: persist the reviewed source/name creature taxonomy on managed
    // imported NPCs and Mounts. A6 owns the active-GM/version/pack lifecycle;
    // SDX is optional and is consulted only through its runtime map, so an
    // absent SDX install is a clean SDE-only run.
    setTimeout(async () => {
      try {
        const { runCreatureTypeBackfill } = await import("./importer/monsters/creature-type-backfill.mjs");
        const result = await runCreatureTypeBackfill({ game });
        if (result?.status === "completed" && result.counts?.applied) {
          ui.notifications.info(game.i18n.format("SDE.notifications.creatureTypesAssigned", { count: result.counts.applied }));
        } else if (result?.status === "failed") {
          console.error(`${MODULE_ID} | automatic creature-type backfill did not complete:`, result);
        }
      } catch (err) {
        console.error(`${MODULE_ID} | automatic creature-type backfill failed:`, err);
      }
    }, 5000);
    // Spell↔class self-heal, EVERY load (index-scan cheap, idempotent, silent
    // when there's nothing to do): spells imported before their caster class
    // existed link up as soon as both are present, whichever was created first.
    // Guard to the SINGLE active GM (game.users.activeGM) so a table with
    // several GMs online doesn't run the pack-write sweep concurrently — the
    // same pattern used by the merchant/loot/session-recap workers.
    setTimeout(async () => {
      if (!isActiveGM()) return;
      try {
        const { relinkSpellsToClasses } = await import("./importer/items/item-importer.mjs");
        const n = await relinkSpellsToClasses();
        if (n) ui.notifications.info(game.i18n.format("SDE.notifications.spellsLinked", { count: n }));
      } catch (err) {
        console.error(`${MODULE_ID} | spell↔class re-link sweep failed:`, err);
      }
    }, 5000);
    // Borrowed-list caster self-heal, EVERY load (index-scan cheap, idempotent,
    // silent when there's nothing to do): a Wizard-variant borrower (Green
    // Knight casts the neutral Druid list) whose spells were imported after the
    // class — or an existing world that predates this wiring — gets its class
    // uuid stamped onto its variant's spells so the level-up spellbook offers
    // exactly that list. Deferred so it never delays ready. Guarded to the
    // SINGLE active GM like the sweep above — it writes spell items, so several
    // GMs online would otherwise run it concurrently.
    setTimeout(async () => {
      if (!isActiveGM()) return;
      try {
        const { tagBorrowedSpellLists } = await import("./importer/char-content/class-unit-importer.mjs");
        const n = await tagBorrowedSpellLists();
        if (n) ui.notifications.info(game.i18n.format("SDE.notifications.borrowedSpellsTagged", { count: n }));
      } catch (err) {
        console.error(`${MODULE_ID} | borrowed-list spell tag sweep failed:`, err);
      }
    }, 5000);
    // Class-grant self-heal, EVERY load (index-scan cheap, idempotent, silent
    // when there's nothing to do): classes imported before natural weapons and
    // priced gear were told apart granted BOTH, so the char-builder issued every
    // new Duelist a free Rapier and Falchion. Strip the gear back out so
    // existing worlds don't need a re-import. Same single-active-GM guard as the
    // sweeps above — it writes Class items.
    setTimeout(async () => {
      if (!isActiveGM()) return;
      try {
        const { pruneBoughtGearGrants } = await import("./importer/char-content/class-unit-importer.mjs");
        const n = await pruneBoughtGearGrants();
        if (n) ui.notifications.info(game.i18n.format("SDE.notifications.classGearPruned", { count: n }));
      } catch (err) {
        console.error(`${MODULE_ID} | class-grant prune sweep failed:`, err);
      }
    }, 5000);
  }
});

/** What an encounterMaps call is about: the battle named, else the one in progress (`current()` is `{ battle, scene }`). */
async function battleInProgress(battleId) {
  const { BattleMaps } = await import("./encounter/battle-maps/encounter-battle.mjs");
  return { BattleMaps, id: battleId ?? BattleMaps.current()?.battle?.id ?? null };
}

function checkCoexistence() {
  if (!game.settings.get(MODULE_ID, "warnIfCrawlHelperEnabled")) return;
  if (game.modules.get("shadowdark-crawl-helper")?.active) {
    ui.notifications.warn(game.i18n.localize("SDE.notifications.crawlHelperConflict"));
  }
}
