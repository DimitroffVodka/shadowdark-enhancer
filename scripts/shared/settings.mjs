import { MODULE_ID } from "./module-id.mjs";
import { ExtraGearEditor } from "../char-builder/gear-editor-app.mjs";
import { LevelGuidelinesEditor } from "../monster-creator/level-guidelines-app.mjs";
import { registerSettingGroups } from "./settings-group-menu.mjs";
import { MonsterLootReviewApp } from "../loot/monster-loot-review-app.mjs";
import { defaultCrawlState } from "../crawl-strip/crawl-state-core.mjs";
import { BOOK_CHECKS, defaultOverlandState } from "../overland/overland-state-core.mjs";
import { DEFAULT_ENCOUNTER_SOURCES } from "../encounter/encounter-sources.mjs";
import { RulesDataApp } from "../rules-data/rules-data-app.mjs";
import { CalendarEditor } from "../calendar/calendar-editor.mjs";

/**
 * Settings-menu entry for Build / Refresh Monster Spells.
 *
 * The refresh is a dialog flow (choose sources → preview → confirm), not a
 * window, so this class has no UI of its own. The Monsters pop-out only ever
 * does `new type().render(true)` with a menu class, so overriding render is
 * the whole shim.
 *
 * It exists because the only other way to reach the refresh was a button inside
 * the Monster Creator's Spellcasting section — three levels deep in an app you
 * would only open to build a monster, which is not where you go when the
 * library is stale.
 */
class MonsterSpellLibraryMenu extends foundry.applications.api.ApplicationV2 {
  async render() {
    const { runMonsterSpellLibraryRefresh } =
      await import("../monster-creator/monster-spell-library.mjs");
    await runMonsterSpellLibraryRefresh();
    return this;
  }
}

/** Which face the window tabs use. Read by styles/sde-ui.css through the data attribute; Montserrat and the default are plain CSS. */
export function applyTabFont() {
  document.body.dataset.sdeTabFont = game.settings.get(MODULE_ID, "tabFont");
}

export function registerSettings() {
  game.settings.register(MODULE_ID, "partyStashMode", {
    name: "SDE.settings.partyStashMode.name",
    hint: "SDE.settings.partyStashMode.hint",
    scope: "world",
    config: false,
    type: String,
    choices: {
      free: "SDE.settings.partyStashMode.free",
      donated: "SDE.settings.partyStashMode.donated",
    },
    default: "free",
    onChange: () => import("../party/party-stash.mjs").then((m) => m.onStashModeChanged()),
  });
  game.settings.register(MODULE_ID, "showHexCoordinates", {
    name: "SDE.settings.showHexCoordinates.name",
    hint: "SDE.settings.showHexCoordinates.hint",
    scope: "user",
    config: true,
    type: Boolean,
    default: false,
    onChange: () => import("../hex-map/coordinate-overlay.mjs").then(m => m.refreshHexCoordinates()),
  });
  game.settings.register(MODULE_ID, "combatMovementDefault", {
    name: "SDE.settings.combatMovementDefault.name",
    hint: "SDE.settings.combatMovementDefault.hint",
    scope: "world",
    config: false,
    type: Number,
    default: 30,
  });

  game.settings.register(MODULE_ID, "oocMovementBudget", {
    name: "SDE.settings.oocMovementBudget.name",
    hint: "SDE.settings.oocMovementBudget.hint",
    scope: "world",
    config: false,
    type: Number,
    default: 90,
  });

  game.settings.register(MODULE_ID, "crawlFreeMovement", {
    name: "SDE.settings.crawlFreeMovement.name",
    hint: "SDE.settings.crawlFreeMovement.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
    onChange: () => {
      import("../crawl-strip/crawl-strip.mjs").then(m => m.CrawlStrip.queueRender());
      import("../crawl-strip/crawl-tracker.mjs").then(m => m.refreshTracker());
    },
  });

  game.settings.register(MODULE_ID, "combatFreeMovement", {
    name: "SDE.settings.combatFreeMovement.name",
    hint: "SDE.settings.combatFreeMovement.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
    onChange: () => {
      import("../crawl-strip/crawl-strip.mjs").then(m => m.CrawlStrip.queueRender());
    },
  });

  game.settings.register(MODULE_ID, "oocEnforceBudget", {
    name: "SDE.settings.oocEnforceBudget.name",
    hint: "SDE.settings.oocEnforceBudget.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "combatEnforceBudget", {
    name: "SDE.settings.combatEnforceBudget.name",
    hint: "SDE.settings.combatEnforceBudget.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "lockMovementOutOfTurn", {
    name: "SDE.settings.lockMovementOutOfTurn.name",
    hint: "SDE.settings.lockMovementOutOfTurn.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  // Portrait shown on the synthetic "Game Master" card in the crawl strip.
  // Defaults to the bundled GM portrait; empty = a plain cowled icon. The GM can
  // also set this by clicking the GM card's portrait in the strip (a FilePicker).
  game.settings.register(MODULE_ID, "gmAvatarImage", {
    name: "SDE.settings.gmAvatarImage.name",
    hint: "SDE.settings.gmAvatarImage.hint",
    scope: "world",
    config: false,
    type: String,
    filePicker: "imagevideo",
    default: `modules/${MODULE_ID}/assets/gm-avatar.jpg`,
    onChange: () => {
      import("../crawl-strip/crawl-strip.mjs").then(({ CrawlStrip }) => CrawlStrip.queueRender());
    },
  });

  // Strip display: each option is a pair. The GM's world setting (in the Crawl
  // Strip window) applies to everyone; the client setting is each user's own
  // choice for their computer and shows in everyone's Configure Settings. The
  // strip uses either (stripOptions), so a player cannot undo the GM's.
  const redrawStrip = () => {
    import("../crawl-strip/crawl-strip.mjs").then(({ CrawlStrip }) => CrawlStrip.queueRender());
  };
  game.settings.register(MODULE_ID, "crawlStripOffForAll", {
    name: "SDE.settings.crawlStripOffForAll.name",
    hint: "SDE.settings.crawlStripOffForAll.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
    onChange: redrawStrip,
  });

  game.settings.register(MODULE_ID, "crawlStripSlimForAll", {
    name: "SDE.settings.crawlStripSlimForAll.name",
    hint: "SDE.settings.crawlStripSlimForAll.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
    onChange: redrawStrip,
  });

  // Where the strip sits and which art its cards use: a pair each, like slim.
  // The GM's value (blank = each user picks) wins over the user's own.
  const stripEdges = { top: "SDE.crawlStrip.edge.top", left: "SDE.crawlStrip.edge.left", right: "SDE.crawlStrip.edge.right" };
  const stripArts = { token: "SDE.crawlStrip.art.token", portrait: "SDE.crawlStrip.art.portrait" };
  game.settings.register(MODULE_ID, "crawlStripEdgeForAll", {
    name: "SDE.settings.crawlStripEdgeForAll.name",
    hint: "SDE.settings.crawlStripEdgeForAll.hint",
    scope: "world",
    config: false,
    type: String,
    choices: { "": "SDE.crawlStrip.eachUserPicks", ...stripEdges },
    default: "",
    onChange: redrawStrip,
  });

  game.settings.register(MODULE_ID, "crawlStripEdge", {
    name: "SDE.settings.crawlStripEdge.name",
    hint: "SDE.settings.crawlStripEdge.hint",
    scope: "client",
    config: false,
    type: String,
    choices: stripEdges,
    default: "top",
    onChange: redrawStrip,
  });

  game.settings.register(MODULE_ID, "crawlStripArtForAll", {
    name: "SDE.settings.crawlStripArtForAll.name",
    hint: "SDE.settings.crawlStripArtForAll.hint",
    scope: "world",
    config: false,
    type: String,
    choices: { "": "SDE.crawlStrip.eachUserPicks", ...stripArts },
    default: "",
    onChange: redrawStrip,
  });

  game.settings.register(MODULE_ID, "crawlStripArt", {
    name: "SDE.settings.crawlStripArt.name",
    hint: "SDE.settings.crawlStripArt.hint",
    scope: "client",
    config: false,
    type: String,
    choices: stripArts,
    default: "token",
    onChange: redrawStrip,
  });

  game.settings.register(MODULE_ID, "crawlStripScale", {
    name: "SDE.settings.crawlStripScale.name",
    hint: "SDE.settings.crawlStripScale.hint",
    scope: "client",
    config: false,
    type: Number,
    range: { min: 0.6, max: 1.5, step: 0.05 },
    default: 1,
    onChange: redrawStrip,
  });

  game.settings.register(MODULE_ID, "crawlStripPanToTurn", {
    name: "SDE.settings.crawlStripPanToTurn.name",
    hint: "SDE.settings.crawlStripPanToTurn.hint",
    scope: "client",
    config: false,
    type: String,
    choices: {
      off: "SDE.settings.crawlStripPanToTurn.off",
      mine: "SDE.settings.crawlStripPanToTurn.mine",
      all: "SDE.settings.crawlStripPanToTurn.all",
    },
    default: "off",
  });

  // Combat extras (ideas from Roll Call's dock); each is the GM's, for the whole table.
  game.settings.register(MODULE_ID, "combatUpNext", {
    name: "SDE.settings.combatUpNext.name",
    hint: "SDE.settings.combatUpNext.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "combatVsScreen", {
    name: "SDE.settings.combatVsScreen.name",
    hint: "SDE.settings.combatVsScreen.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "combatAutoRollNpcInit", {
    name: "SDE.settings.combatAutoRollNpcInit.name",
    hint: "SDE.settings.combatAutoRollNpcInit.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "combatFocusMode", {
    name: "SDE.settings.combatFocusMode.name",
    hint: "SDE.settings.combatFocusMode.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "combatHideUntilSeen", {
    name: "SDE.settings.combatHideUntilSeen.name",
    hint: "SDE.settings.combatHideUntilSeen.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "crawlStripDisabled", {
    name: "SDE.settings.crawlStripDisabled.name",
    hint: "SDE.settings.crawlStripDisabled.hint",
    scope: "client",
    config: false,
    type: Boolean,
    default: false,
    onChange: redrawStrip,
  });

  game.settings.register(MODULE_ID, "crawlStripSlim", {
    name: "SDE.settings.crawlStripSlim.name",
    hint: "SDE.settings.crawlStripSlim.hint",
    scope: "client",
    config: false,
    type: Boolean,
    default: false,
    onChange: redrawStrip,
  });

  // Per person: the tab labels were set in blackletter and some players could not read them.
  game.settings.register(MODULE_ID, "tabFont", {
    name: "SDE.settings.tabFont.name",
    hint: "SDE.settings.tabFont.hint",
    scope: "client",
    config: false,
    type: String,
    choices: {
      newspaper: "SDE.settings.tabFont.newspaper",
      montserrat: "SDE.settings.tabFont.montserrat",
      blackletter: "SDE.settings.tabFont.blackletter",
    },
    default: "newspaper",
    onChange: applyTabFont,
  });

  game.settings.register(MODULE_ID, "warnIfCrawlHelperEnabled", {
    name: "SDE.settings.warnIfCrawlHelperEnabled.name",
    hint: "SDE.settings.warnIfCrawlHelperEnabled.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  // The ability-generation method for the Character Builder. GM-dictated —
  // players roll with whatever method is set here; they cannot change it.
  game.settings.register(MODULE_ID, "charBuilderStatMethod", {
    name: "SDE.settings.charBuilderStatMethod.name",
    hint: "SDE.settings.charBuilderStatMethod.hint",
    scope: "world",
    config: false,
    type: String,
    choices: {
      "3d6-down": "SDE.charBuilder.stats.method.3d6Down",
      "3d6-reroll": "SDE.charBuilder.stats.method.3d6Reroll",
      "3d6-assign": "SDE.charBuilder.stats.method.3d6Assign",
      "4d6h3-down": "SDE.charBuilder.stats.method.4d6Down",
      "4d6h3-assign": "SDE.charBuilder.stats.method.4d6Assign",
      "standard-array": "SDE.charBuilder.stats.method.standardArray",
      "point-buy": "SDE.charBuilder.stats.method.pointBuy",
    },
    default: "3d6-reroll",
  });

  // GM locks on the builder's dice. Once a player has rolled, the buttons that
  // would roll again are gone; the 3d6 method's under-14 reroll and the book's
  // "reroll a duplicate" rule stay. GMs are never locked. Client-side only —
  // the audit chat cards remain the real guard.
  game.settings.register(MODULE_ID, "charBuilderLockStatRolls", {
    name: "SDE.settings.charBuilderLockStatRolls.name",
    hint: "SDE.settings.charBuilderLockStatRolls.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });
  game.settings.register(MODULE_ID, "charBuilderLockTalentRolls", {
    name: "SDE.settings.charBuilderLockTalentRolls.name",
    hint: "SDE.settings.charBuilderLockTalentRolls.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });
  game.settings.register(MODULE_ID, "charBuilderLockGoldRolls", {
    name: "SDE.settings.charBuilderLockGoldRolls.name",
    hint: "SDE.settings.charBuilderLockGoldRolls.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });
  game.settings.register(MODULE_ID, "charBuilderLockHpRolls", {
    name: "SDE.settings.charBuilderLockHpRolls.name",
    hint: "SDE.settings.charBuilderLockHpRolls.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  // Folders of portrait/token art the character builder offers players in a gallery,
  // comma-separated. Empty = feature off. The browse runs on the GM's client, so
  // players need neither FILES_BROWSE nor FILES_UPLOAD, and only these folders are
  // ever exposed to them. Defaults to Tokenizer 2's own PC save locations, so art the
  // GM tokenizes is offered to players automatically; missing folders are skipped.
  game.settings.register(MODULE_ID, "charBuilderArtFolder", {
    name: "SDE.settings.charBuilderArtFolder.name",
    hint: "SDE.settings.charBuilderArtFolder.hint",
    scope: "world",
    config: false,
    type: String,
    filePicker: "folder",
    // Ship self-contained: the module's own bundled art (a dedicated portraits
    // folder plus the ancestry portraits) so the gallery is populated out
    // of the box with no dependency on Tokenizer or any other module. A GM can
    // append their own folders — incl. Tokenizer's save locations — via settings.
    // (Worlds that stored the pre-0.11 default listing assets/classes are fine:
    // the gallery skips folders it cannot browse.)
    default: `modules/${MODULE_ID}/assets/portraits, modules/${MODULE_ID}/assets/ancestries`,
  });

  // Animate the builder's dice (Dice So Nice) for ability / HP / gold rolls.
  // Off by default — the audit chat card still posts, just without the 3D dice.
  game.settings.register(MODULE_ID, "charBuilderDiceSoNice", {
    name: "SDE.settings.charBuilderDiceSoNice.name",
    hint: "SDE.settings.charBuilderDiceSoNice.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  // Auto-max Level-1 hit points instead of rolling the class hit die.
  game.settings.register(MODULE_ID, "charBuilderMaxLevel1HP", {
    name: "SDE.settings.charBuilderMaxLevel1HP.name",
    hint: "SDE.settings.charBuilderMaxLevel1HP.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  // A population table for the builder's Random ancestry (e.g. the Western
  // Reaches d100): its result is matched to an ancestry by name. Empty keeps
  // each ancestry's system.randomWeight. A uuid field renders as a drop target
  // for a RollTable from the sidebar or a compendium.
  game.settings.register(MODULE_ID, "charBuilderAncestryTable", {
    name: "SDE.settings.charBuilderAncestryTable.name",
    hint: "SDE.settings.charBuilderAncestryTable.hint",
    scope: "world",
    config: false,
    // Not required: a required blank field starts as "", and saving the menu
    // with the drop target untouched (it submits null) would then store null,
    // as clearing it does. A stored value is the GM's choice (#187).
    type: new foundry.data.fields.DocumentUUIDField({ type: "RollTable", blank: true, nullable: true, required: false, initial: null }),
    default: null,
  });

  // Fixed starting gold (gp). 0 = roll the standard 2d6×5 gp in the builder.
  game.settings.register(MODULE_ID, "charBuilderStartingGold", {
    name: "SDE.settings.charBuilderStartingGold.name",
    hint: "SDE.settings.charBuilderStartingGold.hint",
    scope: "world",
    config: false,
    type: Number,
    default: 0,
  });

  // GM-curated extra gear for the builder's shop. Holds an array of item UUIDs
  // the GM has granted beyond the curated starting stock (SHOP_STOCK in
  // gear-step.mjs) — magic items, potions, and anything else. Edited in the
  // "Extra Gear" picker window (Character Builder pop-out → Manage Extra Gear).
  // Changing it fires the builder's content-unlock hook so any open builder
  // refreshes its shop.
  game.settings.register(MODULE_ID, "charBuilderExtraGear", {
    scope: "world",
    config: false,
    type: Array,
    default: [],
    onChange: () => Hooks.callAll(`${MODULE_ID}.contentUnlocked`),
  });

  // Ancestry Names/Trinkets and Background/Deity tables are auto-discovered from
  // installed content by the builder (char-builder/data.mjs configuredTables) —
  // no setting to configure; imported tables just work.

  // Internal world setting — not displayed in config UI. Holds the CrawlState singleton.
  // Default is sourced from crawl-state-core.mjs so the setting default and the
  // domain default (including `members` and the `_v` version stamp) can't drift.
  game.settings.register(MODULE_ID, "crawlState", {
    scope: "world",
    config: false,
    type: Object,
    default: defaultCrawlState(),
  });

  // Internal world setting: the one Overland travel state (#229), handled like
  // crawlState: the setting is the truth, written only by the active GM, and
  // every client re-reads it on a payload-free nudge (overland/overland.mjs).
  game.settings.register(MODULE_ID, "overlandState", {
    scope: "world",
    config: false,
    type: Object,
    default: defaultOverlandState(),
  });

  // Overland's weather rule (#230): the Western Reaches' daily roll, or the
  // core book's storm of 1d4 days.
  game.settings.register(MODULE_ID, "overlandWeatherRule", {
    name: "SDE.settings.overlandWeatherRule.name",
    hint: "SDE.settings.overlandWeatherRule.hint",
    scope: "world",
    config: false,
    type: String,
    choices: {
      western: "SDE.settings.overlandWeatherRule.western",
      core: "SDE.settings.overlandWeatherRule.core",
    },
    default: "western",
  });

  // Overland's encounter checks (#257), also set from the Travel panel's
  // Encounters step. The chance is read at each roll, a pushed day adding one;
  // the counts at Start day. The book's: 1 in 6, twice by day, twice by night.
  // The clock bar redraws on a change: the Encounters step shows them.
  const clockBarChanged = () => Hooks.callAll(`${MODULE_ID}.clockBarChanged`);
  game.settings.register(MODULE_ID, "overlandEncounterChance", {
    name: "SDE.settings.overlandEncounterChance.name",
    hint: "SDE.settings.overlandEncounterChance.hint",
    scope: "world",
    config: false,
    type: Number,
    range: { min: 1, max: 5, step: 1 },
    default: BOOK_CHECKS.chance,
    onChange: clockBarChanged,
  });
  game.settings.register(MODULE_ID, "overlandEncounterDay", {
    name: "SDE.settings.overlandEncounterDay.name",
    hint: "SDE.settings.overlandEncounterDay.hint",
    scope: "world",
    config: false,
    type: Number,
    range: { min: 0, max: 4, step: 1 },
    default: BOOK_CHECKS.day,
    onChange: clockBarChanged,
  });
  game.settings.register(MODULE_ID, "overlandEncounterNight", {
    name: "SDE.settings.overlandEncounterNight.name",
    hint: "SDE.settings.overlandEncounterNight.hint",
    scope: "world",
    config: false,
    type: Number,
    range: { min: 0, max: 4, step: 1 },
    default: BOOK_CHECKS.night,
    onChange: clockBarChanged,
  });

  // Overland's automatic forage (#233): the day's first move rolls every
  // member's forage for them. Off, each member forages from the Travel panel.
  game.settings.register(MODULE_ID, "overlandAutoForage", {
    name: "SDE.settings.overlandAutoForage.name",
    hint: "SDE.settings.overlandAutoForage.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
    onChange: clockBarChanged,
  });

  // The Pulp cap an Entertain target may reach: an automatic camp turns to another character at this
  // many luck tokens. Standard mode has one token, so the setting is ignored there.
  game.settings.register(MODULE_ID, "campPulpLuckMax", {
    name: "SDE.settings.campPulpLuckMax.name",
    hint: "SDE.settings.campPulpLuckMax.hint",
    scope: "world",
    config: false,
    type: Number,
    range: { min: 1, max: 10, step: 1 },
    default: 4,
  });

  // The clock bar at the top (#253): who sees it. Everyone by default; nobody
  // during a combat whatever this says.
  game.settings.register(MODULE_ID, "clockBar", {
    name: "SDE.settings.clockBar.name",
    hint: "SDE.settings.clockBar.hint",
    scope: "world",
    config: false,
    type: String,
    choices: {
      all: "SDE.settings.clockBar.all",
      gm: "SDE.settings.clockBar.gm",
      off: "SDE.settings.clockBar.off",
    },
    default: "all",
    onChange: () => Hooks.callAll(`${MODULE_ID}.clockBarChanged`),
  });

  // The world's calendar (scripts/calendar): core's own, or the GM's, kept in
  // calendarCustom ({} until one is saved). Core builds it once, so a change reloads.
  game.settings.register(MODULE_ID, "calendar", {
    name: "SDE.settings.calendar.name",
    hint: "SDE.settings.calendar.hint",
    scope: "world",
    config: false,
    type: String,
    choices: {
      gregorian: "SDE.settings.calendar.gregorian",
      custom: "SDE.settings.calendar.custom",
    },
    default: "gregorian",
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "calendarCustom", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
  });

  // Internal world setting: a worldTime at which the moon was new; the time
  // API's moon phases count from it (scripts/time/time.mjs, MOON_EPOCH). 0
  // means unset: a real new moon of 1348 stands in (time.mjs, defaultMoonEpoch).
  game.settings.register(MODULE_ID, "moonEpoch", {
    scope: "world",
    config: false,
    type: Number,
    default: 0,
  });

  // The calendar's entries (scripts/calendar): a GM's notes and quests, and the
  // lines the module logs as the party travels. And whether the campaign start
  // date has been applied to this world's clock, once.
  game.settings.register(MODULE_ID, "calendarEntries", {
    scope: "world",
    config: false,
    type: Array,
    default: [],
    onChange: () => Hooks.callAll(`${MODULE_ID}.calendarChanged`),
  });
  // What the month view shows players of the imported holidays (the journals
  // pack is the GM's): a GM keeps it up to date (holidays.mjs publishLore).
  game.settings.register(MODULE_ID, "calendarLore", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
    onChange: () => Hooks.callAll(`${MODULE_ID}.calendarLoreChanged`),
  });
  // What each holy day is, read from the GM's Player's Guide (holidays.mjs readHolyDayText).
  game.settings.register(MODULE_ID, "holyDayText", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
    onChange: () => Hooks.callAll(`${MODULE_ID}.calendarLoreChanged`),
  });
  // What each bastion upgrade does, read from the GM's Player's Guide (bastion-text.mjs readUpgradeText).
  game.settings.register(MODULE_ID, "bastionUpgradeText", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
    onChange: () => {
      for (const app of foundry.applications.instances.values()) if (app.document?.type === `${MODULE_ID}.bastion`) app.render();
    },
  });
  game.settings.register(MODULE_ID, "calendarGmOnly", {
    scope: "world",
    config: false,
    type: Array,
    default: [],
    onChange: () => Hooks.callAll(`${MODULE_ID}.calendarChanged`),
  });
  game.settings.register(MODULE_ID, "calendarStarted", {
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  // Monster level guidelines — "what should a level-N monster look like?".
  // Drives the Monster Creator's Level Baseline section and the token-HUD
  // quick-adjust. Stored as a SPARSE diff over the shipped defaults (see
  // level-guidelines.mjs `getGuidelinesTable`), so the default is `{}` rather
  // than a snapshot: a GM who edits one row still inherits later improvements
  // to every other row.
  game.settings.register(MODULE_ID, "levelGuidelines", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
  });

  // Default is sourced from encounter-sources.mjs so it can't drift from the
  // fallbacks in the two consumers. Worlds that stored the pre-4.x pack id are
  // repaired at `ready` by migrateEncounterSources.
  game.settings.register(MODULE_ID, "encounterSources", {
    scope: "world",
    config: false,
    type: Array,
    default: [...DEFAULT_ENCOUNTER_SOURCES],
  });

  game.settings.register(MODULE_ID, "encounterThreshold", {
    scope: "world",
    config: false,
    type: Number,
    default: 1,
  });

  // How often the AUTOMATIC wandering-monster check runs as the crawl clock
  // advances: 1 = every crawl round (the module's original behaviour), N =
  // N rounds after the previous check. The gate itself is `encounterCheckDue`
  // in crawl-state-core.mjs. Set from the Crawl Bar's Encounter right-click
  // menu (1–10), next to the threshold it shares a menu with, so — like
  // encounterThreshold — it is deliberately not in the settings window.
  game.settings.register(MODULE_ID, "encounterCheckFrequency", {
    scope: "world",
    config: false,
    type: Number,
    default: 1,
  });

  // The crawl round the last check ran on — automatic or manual. The frequency
  // is a COUNTDOWN from this, not a grid of round numbers, so changing it
  // mid-crawl takes effect from where the GM stands (switch 3 to 5 three rounds
  // after the last check and the next check is on round 8). Written by
  // encounter-check.mjs on every check; read by the crawl clock. A count left
  // over from an earlier crawl is discarded by the gate (rounds restart at 0).
  game.settings.register(MODULE_ID, "encounterLastCheckRound", {
    scope: "world",
    config: false,
    type: Number,
    default: 0,
  });

  game.settings.register(MODULE_ID, "encounterTableUuid", {
    scope: "world",
    config: false,
    type: String,
    default: "",
  });

  // Terrain tag → RollTable uuid, for hex maps tagged by the Hex Tagger: the
  // encounter check rolls the table for the hex the party is in and falls back
  // to encounterTableUuid. Edited from the Crawl Bar's Encounter right-click
  // menu (Tables by terrain), so — like the threshold — it is not in the
  // settings window. Keys are terrainKey() words (encounter-terrain.mjs).
  game.settings.register(MODULE_ID, "encounterTerrainTables", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
  });

  // Maps each treasure-band id (from treasure-data.mjs TREASURE_TABLES) to a
  // GM-chosen RollTable uuid. Edited in the Loot Generator window. Tables are
  // GM-supplied (loaded from PDFs / built via the Roll Table Importer); this
  // module never seeds them.
  game.settings.register(MODULE_ID, "lootTierTables", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
  });

  // UUIDs of tables the GM added to the Loot Generator picker from the Loot
  // Setup window. World tables use the isLootTable flag instead; this list
  // exists for compendium tables, which can't be flagged in place.
  game.settings.register(MODULE_ID, "lootPickerTables", {
    scope: "world",
    config: false,
    type: Array,
    default: [],
  });

  // The loot tables this GM starred in the Loot Generator (table uuids). Per GM, so one GM's
  // favourites do not reorder another's picker.
  game.settings.register(MODULE_ID, "lootFavouriteTables", {
    scope: "client",
    config: false,
    type: Array,
    default: [],
  });

  // Opt-in: auto loot cards on combat end don't fit every Shadowdark table,
  // so the feature ships disabled.
  game.settings.register(MODULE_ID, "lootDropEnabled", {
    name: "SDE.settings.lootDropEnabled.name",
    hint: "SDE.settings.lootDropEnabled.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "lootDropMode", {
    name: "SDE.settings.lootDropMode.name",
    hint: "SDE.settings.lootDropMode.hint",
    scope: "world",
    config: false,
    type: String,
    choices: {
      npc: "SDE.settings.lootDropMode.npc",
      encounter: "SDE.settings.lootDropMode.encounter",
    },
    default: "npc",
  });

  game.settings.register(MODULE_ID, "lootDropChance", {
    name: "SDE.settings.lootDropChance.name",
    hint: "SDE.settings.lootDropChance.hint",
    scope: "world",
    config: false,
    type: Number,
    range: { min: 0, max: 100, step: 5 },
    default: 50,
  });

  game.settings.register(MODULE_ID, "xpThresholdNormal", {
    name: "SDE.settings.xpThresholdNormal.name",
    hint: "SDE.settings.xpThresholdNormal.hint",
    scope: "world", config: false, type: Number, default: 10,
  });
  game.settings.register(MODULE_ID, "xpThresholdFabulous", {
    name: "SDE.settings.xpThresholdFabulous.name",
    hint: "SDE.settings.xpThresholdFabulous.hint",
    scope: "world", config: false, type: Number, default: 150,
  });
  game.settings.register(MODULE_ID, "uniqueFeatureChance", {
    name: "SDE.settings.uniqueFeatureChance.name",
    hint: "SDE.settings.uniqueFeatureChance.hint",
    scope: "world", config: false, type: Number, default: 100,
  });
  game.settings.register(MODULE_ID, "uniqueFeatureTableUuid", {
    scope: "world", config: false, type: String, default: "",
  });

  game.settings.register(MODULE_ID, "forgeTableOverrides", {
    scope: "world", config: false, type: Object, default: {},
  });

  game.settings.register(MODULE_ID, "lootSetupSeen", {
    scope: "world", config: false, type: Boolean, default: false,
  });

  // The last module version this browser was shown the "What's new" window for. Client scope is
  // per browser: each browser is told once per update. See scripts/shared/whats-new.mjs.
  game.settings.register(MODULE_ID, "whatsNewSeen", {
    scope: "client", config: false, type: String, default: "",
  });

  // Importer library snapshot — { version, keys, fresh }. `keys` is every row
  // the Manage tree knew about when this module version first loaded; `fresh`
  // is the subset that version ADDED, which the hub badges and its "New"
  // filter read. See scripts/importer/importer-hub-news.mjs.
  game.settings.register(MODULE_ID, "importerCatalog", {
    scope: "world", config: false, type: Object, default: {},
  });

  // The import wizard finished a run in this world: { at, version, books }. The importer's front door
  // reads it (a world that has imported shows the hub, not the first-time wizard), and it is the only
  // record of an import done from books used once, which leave no linked file behind.
  game.settings.register(MODULE_ID, "importerWizardRun", {
    scope: "world", config: false, type: Object, default: {},
  });

  // Module version whose "run the quick import wizard first" prompt this world last saw, so a GM who
  // answers Not now is asked again once per release, not on every load. See importer-hub-news.mjs.
  game.settings.register(MODULE_ID, "importerWizardAsked", {
    scope: "world", config: false, type: String, default: "",
  });

  // The one-time rewrite of hex pages filed one <p> per printed line has run
  // (reflowLegacyHexPages). Once, because later imports share that shape.
  game.settings.register(MODULE_ID, "hexReflowDone", {
    scope: "world", config: false, type: Boolean, default: false,
  });

  // Last module version whose automatic monster backfill ran in this world —
  // the update-time sweep that replaced Maintenance → "Backfill monsters".
  game.settings.register(MODULE_ID, "backfillVersion", {
    scope: "world", config: false, type: String, default: "",
  });

  // Last module version whose missing-only monster text enricher backfill
  // completed in the managed Enhancer Actors pack. This is E2's consumer-owned
  // gate; it is deliberately separate from the legacy full-fidelity
  // `backfillVersion` worker and from E3's creature-type stamp.
  game.settings.register(MODULE_ID, "enricherBackfillVersion", {
    scope: "world", config: false, type: String, default: "",
  });

  // Last module version whose missing-only reviewed creature taxonomy pass
  // completed in the managed Enhancer Actors pack. E3 owns this stamp
  // independently from the legacy fidelity and E2 text backfills.
  game.settings.register(MODULE_ID, "creatureTypeBackfillVersion", {
    scope: "world", config: false, type: String, default: "",
  });

  // Last module version whose automatic Monster Spell library refresh completed
  // in this world (#54/#75). Empty means it has never run. The refresh is
  // skipped entirely while this equals the running module version, and the stamp
  // advances only after a complete successful refresh — so a failed run is
  // retried on the next activation rather than being remembered as done.
  // Clearing it forces exactly one more automatic run; the manual
  // Build / Refresh action stays available either way.
  game.settings.register(MODULE_ID, "monsterSpellSyncVersion", {
    scope: "world", config: false, type: String, default: "",
  });

  game.settings.register(MODULE_ID, "encounterRollGMOnly", {
    name: "SDE.settings.encounterRollGMOnly.name",
    hint: "SDE.settings.encounterRollGMOnly.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  // Which rows of a region's points-of-interest table the party has already found,
  // keyed by table uuid: a d20 list of one-off places should not repeat a find.
  game.settings.register(MODULE_ID, "poiUsed", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
  });

  // The book's 1-in-20: a hex that is not a keyed location can turn out to be a
  // point of interest when the party enters it. 5 % = one face in twenty; 0 off.
  game.settings.register(MODULE_ID, "poiArrivalChance", {
    name: "SDE.settings.poiArrivalChance.name",
    hint: "SDE.settings.poiArrivalChance.hint",
    scope: "world",
    config: false,
    type: Number,
    range: { min: 0, max: 100, step: 1 },
    default: 5,
  });

  game.settings.register(MODULE_ID, "pauseOnEncounter", {
    name: "SDE.settings.pauseOnEncounter.name",
    hint: "SDE.settings.pauseOnEncounter.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "autoRollActiveTable", {
    name: "SDE.settings.autoRollActiveTable.name",
    hint: "SDE.settings.autoRollActiveTable.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  // Hard Luck's first rule (GMWR p.30), shown in the Modes of Play window.
  // Default OFF since #178: a Mode of Play is opt-in. A world that saved a
  // value keeps it; one that never did loses the natural-1 block until a GM
  // ticks it (the changelog says so). Key unchanged, so no migration.
  game.settings.register(MODULE_ID, "luckRerollPreventNat1", {
    name: "SDE.settings.luckRerollPreventNat1.name",
    hint: "SDE.settings.luckRerollPreventNat1.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  // Modes of Play (core rulebook p.111; Hard Luck GMWR p.30): one switch per
  // rule, all off by default, all shown in the Modes of Play window.
  game.settings.register(MODULE_ID, "modeBlitzLights", {
    name: "SDE.settings.modeBlitzLights.name",
    hint: "SDE.settings.modeBlitzLights.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "modeChaosInitiative", {
    name: "SDE.settings.modeChaosInitiative.name",
    hint: "SDE.settings.modeChaosInitiative.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  // Chaos Mode's reroll shows Dice So Nice only when asked: 3D dice for the
  // whole tracker every round get tiresome. An option, not a rule, so the
  // Chaos box's switch leaves it alone.
  game.settings.register(MODULE_ID, "modeChaosDiceSoNice", {
    name: "SDE.settings.modeChaosDiceSoNice.name",
    hint: "SDE.settings.modeChaosDiceSoNice.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  // The core dying rule's one option (#181), shown in the Deadly box of the
  // Modes of Play window as an option, not a rule: the Deadly switch leaves it.
  game.settings.register(MODULE_ID, "dyingHiddenTimer", {
    name: "SDE.settings.dyingHiddenTimer.name",
    hint: "SDE.settings.dyingHiddenTimer.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  // The other half of who sees the timer (#290): no chat message at all.
  game.settings.register(MODULE_ID, "dyingSilentTimer", {
    name: "SDE.settings.dyingSilentTimer.name",
    hint: "SDE.settings.dyingSilentTimer.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "modeDeadlyTimer", {
    name: "SDE.settings.modeDeadlyTimer.name",
    hint: "SDE.settings.modeDeadlyTimer.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "modeDeadlyStabilize", {
    name: "SDE.settings.modeDeadlyStabilize.name",
    hint: "SDE.settings.modeDeadlyStabilize.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "modeFatality", {
    name: "SDE.settings.modeFatality.name",
    hint: "SDE.settings.modeFatality.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "modeGrinder", {
    name: "SDE.settings.modeGrinder.name",
    hint: "SDE.settings.modeGrinder.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "modeGrinderHitDice", {
    name: "SDE.settings.modeGrinderHitDice.name",
    hint: "SDE.settings.modeGrinderHitDice.hint",
    scope: "world",
    config: false,
    type: Number,
    range: { min: 1, max: 4, step: 1 },
    default: 1,
  });

  game.settings.register(MODULE_ID, "modeGrinderOverflowCon", {
    name: "SDE.settings.modeGrinderOverflowCon.name",
    hint: "SDE.settings.modeGrinderOverflowCon.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  // Set once the world has taken Shadowdark Extras' Grinder values, so they are read a single time.
  game.settings.register(MODULE_ID, "grinderSeeded", {
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "modeHunterXp", {
    name: "SDE.settings.modeHunterXp.name",
    hint: "SDE.settings.modeHunterXp.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "modePulpSessionLuck", {
    name: "SDE.settings.modePulpSessionLuck.name",
    hint: "SDE.settings.modePulpSessionLuck.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "modePulpLuckCrit", {
    name: "SDE.settings.modePulpLuckCrit.name",
    hint: "SDE.settings.modePulpLuckCrit.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "modePulpForceReroll", {
    name: "SDE.settings.modePulpForceReroll.name",
    hint: "SDE.settings.modePulpForceReroll.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "modeHardLuckEffects", {
    name: "SDE.settings.modeHardLuckEffects.name",
    hint: "SDE.settings.modeHardLuckEffects.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "spellMishapAutoRoll", {
    name: "SDE.settings.spellMishapAutoRoll.name",
    hint: "SDE.settings.spellMishapAutoRoll.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "scavengerAutomate", {
    name: "SDE.settings.scavengerAutomate.name",
    hint: "SDE.settings.scavengerAutomate.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "parryAutomate", {
    name: "SDE.settings.parryAutomate.name",
    hint: "SDE.settings.parryAutomate.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "autoNpcCombat", {
    name: "SDE.settings.autoNpcCombat.name",
    hint: "SDE.settings.autoNpcCombat.hint",
    scope: "world",
    config: false,
    type: String,
    choices: {
      off: "SDE.settings.autoNpcCombat.off",
      act: "SDE.settings.autoNpcCombat.act",
      auto: "SDE.settings.autoNpcCombat.auto",
    },
    default: "off",
  });

  game.settings.register(MODULE_ID, "tauntAutomate", {
    name: "SDE.settings.tauntAutomate.name",
    hint: "SDE.settings.tauntAutomate.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  // Split out because ammunition decrements on every ranged attack, so it fires
  // far more often than the gear cases — a table that finds it noisy can drop
  // just this half without turning the talent off.
  game.settings.register(MODULE_ID, "scavengerWatchAmmo", {
    name: "SDE.settings.scavengerWatchAmmo.name",
    hint: "SDE.settings.scavengerWatchAmmo.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
  });

  // Per-source downtime outcome text, unlocked by the GM from their own book.
  // Keyed by source slug ("cs6", "western-reaches") → the unlock record built by
  // downtime-core.buildUnlockRecord. The module ships the SKELETON only (slot
  // labels, DCs, costs); every outcome string in here came from the GM's own
  // paste, so nothing copyrighted is bundled. Edited in the Downtime window.
  game.settings.register(MODULE_ID, "downtimeContent", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
  });

  // Live downtime session: which book, whether picks are still open, each
  // character's chosen activity and settled result. Internal — the Downtime
  // window and its socket handlers own it. Written ONLY by a GM (players can't
  // write world settings, which is why their actions travel over the socket);
  // every client re-reads it on a payload-free nudge, exactly like crawlState.
  game.settings.register(MODULE_ID, "downtimeSession", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
  });

  // The settlement the party is recruiting in (#205), when the GM says so: a settlement
  // kind ("village", "town", "city", "city_state"), "none", or "" for the party's hex.
  // Set from the Recruit a warband section of the Downtime window.
  game.settings.register(MODULE_ID, "downtimeSettlement", {
    scope: "world",
    config: false,
    type: String,
    default: "",
  });

  // The pit fight currently on. Internal — the Pit Fighting window owns it.
  //
  // Persisted rather than held on the app instance because a bout OUTLIVES the
  // window by design: the GM sets the offer up, closes the window to run the
  // fight on the canvas, and comes back a while later for the prize and the
  // fame. Keeping it in memory meant closing the window silently destroyed the
  // stakes and the drawn text, with nothing anywhere to recover them from.
  //
  // The DRAWN TEXT is stored, not just the dice. Venue and foe come off random
  // table draws, so re-deriving a bout from its totals would hand back a
  // different fight.
  game.settings.register(MODULE_ID, "pitFightingBout", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
  });

  // Encounter battle maps (docs/plans/encounter-battle-maps.md). The GM's per-terrain
  // choices: {[terrain]: {pinned: mapId|null, disabled: mapId[]}}. Internal — written
  // ONLY by the map picker (pin, Pick at random, switch a map off), and always as the
  // whole value (a setting, not a document flag, so there is nothing for replaceModuleFlag
  // to guard). No entry for a terrain means the library's first map is the default; an
  // entry with no pin that is on means random, on purpose, so a writer that saves an
  // entry must save the pin the GM sees (resolveDefaultMap in encounter-maps.mjs). Read
  // through the map library's normalizePrefs, which drops anything the picker did not
  // write. The key is spelled out here, as constants.mjs SETTINGS.prefs spells it.
  game.settings.register(MODULE_ID, "encounterMapPrefs", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
  });

  // Preload a battle map's art on every player's computer while the GM sets the battle
  // up, with a readout of who is ready. Written by the GM here; read by every client,
  // because a player's computer only loads when the world says so. Same spelling as
  // constants.mjs SETTINGS.preload.
  game.settings.register(MODULE_ID, "encounterMapPreload", {
    name: "SDE.settings.encounterMapPreload.name",
    hint: "SDE.settings.encounterMapPreload.hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
  });

  // Developer-only hex-map CSV comparison; hidden from the normal settings UI.
  // The GM's own switch (Hex map toolbar) to stop the hover card following the mouse over the hex map.
  game.settings.register(MODULE_ID, "hexTooltipHidden", {
    scope: "client",
    config: false,
    type: Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "hexMapsDevTools", {
    name: "SDE.settings.hexMapsDevTools.name",
    hint: "SDE.settings.hexMapsDevTools.hint",
    scope: "client",
    config: false,
    type: Boolean,
    default: false,
  });

  // The GM's "see the fog as the players do" switch (hex-fog.mjs): this browser's, and kept over a reload.
  game.settings.register(MODULE_ID, "hexPlayerFogView", {
    scope: "client",
    config: false,
    type: Boolean,
    default: false,
    onChange: () => import("../hex-map/hex-fog.mjs").then((m) => m.refreshHexFog()),
  });

  // The GM's "no fog at all, I am reviewing the map" switch (hex-fog.mjs): this browser's, kept over a reload.
  game.settings.register(MODULE_ID, "hexFogHidden", {
    scope: "client",
    config: false,
    type: Boolean,
    default: false,
    onChange: () => import("../hex-map/hex-fog.mjs").then((m) => m.refreshHexFog()),
  });

  // Feature pop-outs (Configure Settings → this module). Every setting listed
  // in SETTING_GROUPS is registered with `config: false` — here or in its
  // feature file — and rendered inside its group's window instead.
  registerSettingGroups({
    charBuilderExtraGear: ExtraGearEditor,
    monsterSpellLibrary: MonsterSpellLibraryMenu,
    levelGuidelines: LevelGuidelinesEditor,
    monsterLoot: MonsterLootReviewApp,
    calendarEditor: CalendarEditor,
  });

  // Rules data (#195): the tables the Western Reaches books consult rather
  // than roll, read by game.shadowdarkEnhancer.rules. Starts empty; nothing
  // from a book ships. One GM-only window shows, edits and imports them.
  game.settings.register(MODULE_ID, "rulesData", {
    scope: "world", config: false, type: Object, default: {},
  });
  // The rulesets of maps besides the Western Reaches, by id: `rulesData` above is
  // the default one. A scene names the one it uses in its `rulesSet` flag.
  game.settings.register(MODULE_ID, "rulesSets", {
    scope: "world", config: false, type: Object, default: {},
  });
  game.settings.registerMenu(MODULE_ID, "rulesData", {
    name: "SDE.settings.rulesData.name",
    hint: "SDE.settings.rulesData.hint",
    label: "SDE.settings.rulesData.label",
    icon: "fa-solid fa-scroll",
    type: RulesDataApp,
    restricted: true,
  });
}
