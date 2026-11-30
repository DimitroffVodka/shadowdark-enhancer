# Shadowdark Enhancer — Module API

A versioned, public API for other modules and macros to drive Shadowdark
Enhancer's importer, linker, encounter, loot, table, bundle, monster-art,
monster-spell-library, merchant, party-XP, session-recap, character-builder,
and Forge & Loot features.

**Namespaces:** [`import`](#import--universal-dump-segmentation) ·
[`items`](#items--bulk-items-importer) · [`monsters`](#monsters--bulk-monster-importer) ·
[`linker`](#linker--name--compendium-resolution) · [`encounter`](#encounter) ·
[`encounterMaps`](#encountermaps--battle-maps-for-encounters) ·
[`loot`](#loot) · [`tables`](#tables) · [`bundle`](#bundle--suite-export--import) ·
[`mutator`](#mutator) · [`monsterCreator`](#monstercreator--forge) ·
[`monsterSpells`](#monsterspells) · [`forge`](#monstercreator--forge) · [`forgeLoot`](#forgeloot--preview-first-generator-shell) · [`tokenArt`](#tokenart--monster-compendium-art) ·
[`merchant`](#merchant--shop-window--transaction-log) ·
[`partyXp`](#partyxp--party-xp-awards) · [`recap`](#recap--session-recap) ·
[`charBuilder`](#charbuilder--guided-character-creation) ·
[`actors`](#actors--western-reaches-boats) · [`bastion`](#bastion--bastions) · [`traps`](#traps--trap-regions) ·
[`statDamage`](#statdamage--tracked-ability-damage) · [`quests`](#quests--the-quest-log) ·
[`dying`](#dying--death-timers-and-stabilizing) · [`tempHp`](#temphp--temporary-hit-points) ·
[`hexMaps`](#hexmaps--hex-map-tagging-and-the-extras-dataset) ·
[`rules`](#rules--western-reaches-rules-data) ·
[`holidays`](#holidays--when-a-holiday-falls-and-what-it-does-to-carousing) ·
[`time`](#time--season-day-and-night-sun-moon-and-anchors) ·
[`overland`](#overland--the-travel-state)

**API version:** `1.38.0` (semver — additive changes bump the minor version,
breaking changes the major; check `apiVersion` before relying on newer keys).

## Discovery

The API lives at `game.shadowdarkEnhancer` and is mirrored at the
Foundry-conventional `game.modules.get("shadowdark-enhancer")?.api`.
For interop, wait for the ready signal:

```js
Hooks.once("shadowdarkEnhancer.ready", (api) => {
  console.log("SDE API", api.apiVersion);
});
```

Many entry points are **GM-only** (anything that creates or modifies
documents); they warn and return `null` for non-GM callers. Import-type
operations follow the module's never-delete contract: they create or skip,
never overwrite or remove existing documents.

## `owns` — adopted gameplay ownership

`api.owns("hex.fog", scene)` is true for a hexagonal scene that is adopted and
has not had its fog switched off on that scene. Extras is not consulted: native
fog runs whether or not Extras is installed or active, and Extras stands down its
fog writes, arrival rolls and overlay there, and its token/pin/tooltip/coordinate
consumers use native disclosure on scenes the Enhancer owns.

`api.owns("hex.tooltip", scene)` is true for a hexagonal scene that is numbered
or adopted, where the Enhancer's Hex Data hover card and editor are in use;
Extras reads it to leave its own hover card off.

`api.owns("hex.baked", scene)` (since `1.31.0`) is true for a hexagonal scene that
carries a bake of Shadowdark Extras (its `bakedPyramid` flag with the pyramid's
`meta`), whether or not Extras is installed. The Enhancer draws such a scene
itself, from the world's own pieces, unless an Extras that draws baked maps has
already taken the scene's manager. Any other feature name returns `false`.

`api.hexMaps.fog.disclosed(scene, offset, kind)` uses the same predicate as the
native consumers (`kind` is `terrain` or `location`). GM-only
`setDisclosure(offset, {revealed, locationRevealed}, scene)` changes disclosure
without clearing visit or first-entry history; it reveals to every party, while
travel and Hex Data write to one party's own entry. `setEnabled(boolean, scene)`
controls native fog without modifying any SDX state. `revealParty(token,
{weather})` is a reveal-only pass: it never visits or rolls arrival tables.
GM-only `reset({partyId, keys, rearm}, scene)` puts hexes back to unexplored:
`partyId` is one party's map (null: everyone's, the shared layer and every
party's own entry), `keys` limits it to `"i_j"` cell keys (null: every hex),
and `rearm` also lets first-entry tables roll again (a party's own ids only; the
legacy `arrivalRolled` flag clears only for everyone). It resolves
`{count}` of the hexes it changed, writes once, and never touches terrain,
notes, links or roll-table settings. `resetPreview(options, scene)` returns that
count without writing, `undoInfo(scene)` returns `{at, partyId, count}` of the
reset an undo would reverse (or null), and `undoReset(scene)` restores exactly
those hexes, once.
Committed travel is invoked by Overland after payment. Keyed location notes
may additionally be marked in the Hex Data editor; public terrain notes remain
visible on revealed cells. Deliberate raw Foundry document access is outside
this ordinary-play spoiler-protection boundary.

### Drawing from disclosure: `disclosed` and `shadowdark-enhancer.hexFogChanged`

A module that draws something per hex (a baked map's keyed art, map furniture)
asks `api.hexMaps.fog.disclosed(scene, { i, j }, "location")` for each hex and
redraws on `hexFogChanged`. **`"location"` is the kind for art and furniture**:
it is true only once the party has been to the hex or the GM revealed the
location, the test the keyed location notes use, so the art and the pin appear
together. `"terrain"` is the veil's own kind: true for a hex the party has only
seen. Three answers, for a hex whose terrain is revealed:

| Hex | `"terrain"` | `"location"` |
|---|---|---|
| seen, never visited | `true` | `false` |
| visited by the party | `true` | `true` |
| GM revealed the location (`locationRevealed`) | `true` | `true` |

`disclosed` is synchronous. It takes the scene document and an `{i, j}` offset
and answers for the person asking: a player from the projection the GM's client
publishes, the GM from the private records, for the party they are viewing (the
one selected, else the one travelling; with neither, only what was revealed to
everyone). It returns `false` for a hex with no record and before the GM's
records have loaded, which happens when the canvas first draws. A scene that
somehow holds two record stores throws `SDE.hexRecords.duplicateStore`; treat a
throw as hidden.

```js
Hooks.on("shadowdark-enhancer.hexFogChanged", ({ sceneId }) => {
  // sceneId is canvas.scene.id; disclosed(...) already answers the new state
});
```

Fires on **every client**, GM and players, each time that client redraws the
scene on the canvas, after the overlay is rebuilt. A redraw follows a travel
reveal, `setDisclosure` and `reset` / `undoReset` (on the GM's client from the
GM's records, on a player's from the projection the GM's client publishes), a
party selection (on the client that makes it), a roster change (on players'
clients only: the GM's own map is read from each party's own entry, which a
roster change does not touch), `setEnabled`, a change to the scene's flags, and
the first draw of a scene once the GM's records have loaded. Writes that land in
one frame share one redraw and one hook. `setEnabled` is two redraws on a real
client (its own, and the one its scene-flag write queues a frame later), so a
consumer with an expensive redraw should coalesce signals to a frame.

It also fires on a pass that draws no overlay: the scene is not owned
(`owns("hex.fog", scene)` is false, for instance right after `setEnabled(false)`),
or the GM hid the veil on that browser (disclosure itself is unchanged by that).
A consumer that sees the Enhancer stand down can fall back to its own state.
Nothing fires while the canvas is not ready. Added in `1.30.0`.

---

## `import` — universal dump segmentation

```js
// Pure + synchronous. One pasted text → typed buckets.
const seg = api.import.segment(rawPastedText);
// → { monsters: [...], items: [{draft, warnings}...], tables: [...],
//     skipped: [{name, reason}...] }
```

Deterministic anchor-based recognition (statblock `AC…LV` lines, item
`Benefit./Curse.` riders and `N gp` cost lines, dice-table headers/ranges).
Unrecognized blocks land in `skipped` — never silently dropped.

## `actors` — Western Reaches boats

```js
// GM-only. Opens the Importer Hub seeded for the Western Reaches boats table
// (Player's Guide p118): it grabs that page from the GM's OWN uploaded WR PDF
// (no stats are bundled), parses the eight boats, and shows them in the preview.
// Committing files them as `shadowdark-enhancer.boat` actors into the sde-actors
// compendium (skipping same-name boats). A paste box covers a missing PDF.
await api.actors.importBoats();
```

Boats import through the standard paste → preview → commit flow, exactly like
monsters and items. The Importer Hub's **Manage → Vehicles → Boats** tree opens the
same flow (as does `api.actors.importBoats()`).

## `traps` — trap regions

A trap is a Scene Region with a `shadowdark-enhancer.trap` behavior: `trap` (its name), `trigger` (words only: what sets it
off), `effect`, `checkAbility` (`none`, `str`, `dex`, `con`, `int`, `wis` or `cha`) and `checkDc`, a `damage` dice formula,
`applyDamage` (take the damage off the characters, default on), `holds`, `when` (`enter`, `round` or `manual`), `chance`
(`"1:6"`; blank for always), `gmNotes`, `resets` and `sprung`. Added in `1.28.0`.

- **Firing.** One GM client posts the trap's card: when a token moves in (`enter`: once, then `sprung`, unless `resets`), on
  entry and again each round the token stays (`round`: a combat round during a fight, otherwise a crawl round), or only when a
  GM springs it (`manual`). A `chance` gates each firing.
- **A check** puts a Roll link for each character on the card (the party Request roll card): their owners roll, the card shows
  who passed, and each who fails takes the `damage`.
- **`holds`** (quicksand) works the other way round: each character is caught where they stand, takes the damage at once and
  every round after, pass or fail, and cannot be moved by a player (the token carries a `held` flag); the check is their escape
  roll, and a pass frees them. A hold on a trap that is gone, disabled or no longer around the token lets go by itself.

```js
api.traps.type;                  // "shadowdark-enhancer.trap"
await api.traps.roll();          // { trap, trigger, effect, damage } from the system's Trap tables, or null
await api.traps.spring(regionOrId, { token });  // GM only: fire the trap by hand (for the token, else every token in it); false if the region has no trap
await api.traps.release(token);  // GM only: free a held token; false if it was not held
await api.traps.placeAdventure(scene);  // GM only: add the traps the module knows for an adventure's scene (default: the viewed scene),
                                 // as regions; touches no pins, creatures or walls, and leaves a trap that is already there
                                 // alone. Resolves { status, placed, existing, skipped }; status "none" for a map with no traps
await api.traps.placeAdventureMarks(scene);  // GM only: add the secret doors, locked doors and barricades an adventure's key map prints to its
                                 // scene (default: the viewed scene), as hidden tiles only a GM sees; touches nothing else and leaves a symbol that is
                                 // already there alone. Resolves { status, placed, existing }
await api.traps.create({         // GM only; returns the Region
  scene,                         // default: the viewed scene
  points: [x1, y1, x2, y2, …],   // scene pixels, or [{x, y}, …]; default: one square at the scene centre
  generate: true,                // fill from the system's Trap tables first
  trap: { trap: "Pit", effect: "Fall 20 ft", checkAbility: "dex", checkDc: 12, damage: "2d6", when: "enter", gmNotes: "DC 12" },
});
```

## `tempHp` — temporary hit points

One pool of temporary hit points per actor, kept in the `tempHp` flag as `{ value, expires }` (`expires` is a world time, or
`null` for none). Damage spends the pool before HP: the module wraps `ActorSD#applyDamage`, so every damage source that goes
through it (the system's own chat-card Apply damage, and trap damage) honours the pool, and only what is left over reaches the
system, whose clamp to the maximum then applies as usual. HP is never raised above its maximum. Healing leaves the pool alone,
and temp HP do not stack. Added in `1.29.0`.

**Limit.** A source that writes `system.attributes.hp.value` directly never calls `applyDamage`, so it does not spend the
pool, and neither does a manual edit of the HP number. Shadowdark Extras spends the pool itself, through `api.tempHp`, for its
damage card's Apply damage button and for its aura, template, duration-spell and focus-spell damage, from Extras 6.16.1, the release
that closed [shadowdark-extras#215](https://github.com/DimitroffVodka/shadowdark-extras/issues/215); older Extras write hit
points directly, so their hits take HP and leave the pool as it was. A module that deals damage should call
`actor.applyDamage(amount)` rather than write HP.

```js
api.tempHp.of(actor);                          // the points right now (0 when none, or the pool has expired)
await api.tempHp.set(actor, 5);                // set the pool to 5 (0 clears it); keeps the pool's own expiry unless { expires } is given
await api.tempHp.grant(actor, 5, { expires });  // replaces the pool only when 5 is larger; resolves to the points after
```

Each call writes the actor, so the caller needs update permission on it. The Cook camping meal grants 2 points for one world
day; a Player sheet has a **Temp HP** field under the HP box, and the crawl strip shows the pool as `+N` beside HP.

## `bastion` — bastions

A bastion is a place the party owns: an actor of type `shadowdark-enhancer.bastion`
with its own sheet (Overview, Upgrades, Plan, Log). The four types, their upgrade
slots and the twenty upgrades are the printed rules; the sheet draws the bastion
from outside or in. Since 1.27.0.

```js
api.bastion.type;                 // "shadowdark-enhancer.bastion"
api.bastion.types();              // [{ id, cost, ac, hp, slots, weeks, name }, ...] house, outpost, keep, castle
api.bastion.upgrades();           // [{ id, cost, name, effect }, ...] the twenty, one of each per bastion

// GM only. A new bastion of a type, not yet raised; the treasury starts at `treasury` gp.
const actor = await api.bastion.create({ name: "Blackhollow", type: "keep", treasury: 1000 });

api.bastion.open(actor);          // open the sheet; true when it is a bastion
api.bastion.state(actor);         // { type, weeksLeft, week, hp:{value}, treasury, upgrades:[{id,slot,weeksLeft}], repair, log } or null
api.bastion.built(actor);         // ids of the upgrades that are finished, so give their effect
api.bastion.effects(actor);       // { granary, barracks, casino, library, trophyRoom, vault, stable, aviary, infirmary, armorer, blacksmith, tradingPost }: the effects the game applies

api.bastion.openPanel();          // the bastions panel: every bastion you can see
api.bastion.openPanel({ party }); // ...or just those a party owns

api.bastion.partyOf(actor);       // the party actor that owns it, or null
api.bastion.forParty(party);      // the bastion actors a party owns, [] for none
```

| Call | Who | Notes |
|---|---|---|
| `bastion.type` | any | The actor type id. |
| `bastion.types()` | any | A copy of the four types. `name` is a language key (the type's description is in your Player's Guide, not here). |
| `bastion.upgrades()` | any | A copy of the twenty upgrades. `name` is a language key; `effect` is the upgrade's wording as the GM's own Player's Guide PDF prints it (read from p.247 with the sheet's **Read upgrade text** button), `""` until then. |
| `bastion.create({ name, type, treasury })` | GM | Returns the new actor, or `null` for a non-GM or an unknown type. A House takes a week to build, an Outpost two, a Keep four, a Castle eight; upgrades wait until it stands. |
| `bastion.open(actorOrIdOrUuid)` | any | Renders the sheet. Returns whether the argument was a bastion. |
| `bastion.state(actorOrIdOrUuid)` | any | A plain copy of the rules state, or `null`. An upgrade's `slot` is its place on the plan (`-1` for the moat, which has none). |
| `bastion.built(actorOrIdOrUuid)` | any | The finished upgrades' ids (`weeksLeft` 0), `[]` for anything else. |
| `bastion.openPanel({ party })` | any | Opens the Bastion panel (one window; a second call brings it forward). `party` is an actor, id or UUID, to show only that party's bastions. Resolves to the panel. A player sees the bastions they have Observer permission on. |
| `bastion.effects(actorOrIdOrUuid)` | any | `{ granary, barracks, casino, library, trophyRoom, vault, stable, aviary, infirmary, armorer, blacksmith, tradingPost }`, each true only when the bastion stands and has finished that upgrade. A warband garrisoned there (`warband.bastion`, set on its Warband tab) costs 10 gp less a month under a Granary and heals 1d6 more a day under a Barracks; a Casino earns 2d20 gp into the treasury each month start the clock passes; a Library gives the owning party's members +1 on Martial Training and Magical Research downtime checks; a Trophy Room gives them 1 XP for each notable trophy placed on the sheet; a Vault holds up to 100 gear slots of items on the bastion actor; a mount stabled there (the mount's `bastion` flag) shows no starvation warning under a Stable; an Aviary sends one pigeon message a world-clock day from the sheet; an Infirmary is named on a pestilence roll (the patients have ADV on the CON check); an Armorer, Blacksmith or Trading Post opens a shop window on the sheet selling ordinary armor, weapons or basic gear at 10% over list. |
| `bastion.partyOf(actorOrIdOrUuid)` | any | The party actor a bastion names (`system.party`, set on its sheet by the GM), or `null`. |
| `bastion.forParty(partyOrIdOrUuid)` | any | The bastion actors whose `system.party` is that party. |

The sheet's writes are the GM's: costs come out of the bastion's treasury (typed by
the GM, or paid in from a character's purse), an upgrade takes a week, a repair a week and 1 gp per HP, and the
monthly disaster is a button. The effects themselves (the Barracks' healing, the
Granary's saving on a warband's upkeep) are for other features to read through
`bastion.built`.

## `items` — bulk items importer

```js
// Pure parse of one blank-line block:
const parsed = api.items.parse("Probe Rope, 5 gp, 1 slot");
// → { draft: { name: "Probe Rope", type, cost, slots, description, riders, img },
//     warnings: [] }   (or null when the block has no item anchor)

// GM-only: file drafts into the managed Items compendium (conflict-handled):
const result = await api.items.create([parsed.draft], { source: "cs2" });
```

## `monsters` — bulk monster importer

```js
api.monsters.openImporter();                    // open the hub on the Monsters tab
await api.monsters.importDump(rawText, "cs4");  // headless: parse + create NPCs
await api.monsters.backfill({ dryRun: true });  // upgrade existing imports

// Headless pre-suite migration: backfill + copy world imported actors into
// sde-actors, move the originals to _Backup, retire the legacy pack in place.
// GM-only; returns the migrateActors result, or null if blocked.
await api.monsters.migrateSuite({ dryRun: true });
```

`backfill` accepts `{ scope: "pack" | "selection", actorUuids, dryRun }`. The
same sweep runs automatically once per module version at world load, so calling
it by hand is only needed to force a re-run or to target a selection.

## `linker` — name → compendium resolution

System/Core compendia win on a name clash; imports fill gaps.

```js
const m = await api.linker.resolveMonster("Gloomrat");
// → { uuid: "Compendium....Actor.xxxx", name: "Gloomrat" } | null
const i = await api.linker.resolveItem("Torch");
api.linker.invalidate(); // drop both caches after bulk content changes
```

## `encounter`

```js
await api.encounter.check();          // run an encounter check
await api.encounter.check({ threshold: 2, hex, scene, label, clockLabel }); // 1.17.0: the chance, hex, map and labels given
await api.encounter.check({ hex, scene, travel: true }); // 1.21.0: the party is travelling
api.encounter.openRoller();           // roller window
api.encounter.openCodex();            // 1.33.0: the players' Encounters Met journal; false before the first line
api.encounter.setActiveTable(uuid);   // bind the active encounter table
api.encounter.getThreshold(); api.encounter.setThreshold(3);
api.encounter.getCheckFrequency(); api.encounter.setCheckFrequency(3); // automatic crawl-round check: every 3 rounds, counted from the last check
await api.encounter.tableForHex({ num: 2849, terrain: "forest", features: ["river", "coast"] }); // → RollTable | null
```

`check(options?)` resolves to `{ total, hit }`. With no options it is the
crawl's check: the threshold setting, and the party's hex on a tagged map.
Since 1.17.0 it also takes:

- `threshold`: the chance to use, in 6.
- `hex`: `{ num, terrain, features, region }`, used instead of the party's
  hex. The region names the table's zone.
- `scene`: the map the hex is on. Its region scan decides a table's north or
  south half, whatever map the GM is viewing.
- `label`: shown first on the card.
- `clockLabel`: the Session Recap's clock label.

Since 1.21.0 it also takes `travel`: the party is travelling. On a hit, the
next draw of that check's table (the auto-roll, or the GM's next Roll of it)
gives a point of interest on the zone rows the GM Guide marks "Point of
Interest if during hex travel", rolled on the region's Points of Interest
table. The next check replaces it, and it lives only on the client that ran
the check. Default `false`.

Overland's travel checks use these; its moves pass `travel: true`, its camps
and Start day don't.

### `encounter.openCodex()`

Added in 1.33.0. Opens the **Encounters Met** journal — the players' own log of what the table
has seen. A line is filed when an encounter is shown to them: posted to chat
(`postEncounter` with a public post) or brought to the table as a battle map.
A GM-only post is not filed. One page a region (and one for what was met off
the map), newest first, each line the day and hour, the hex and terrain, and
the creature with its art, count and facets — or the row's text for a point of
interest. Returns `false` when nothing has been met yet. Entries live on each
page's `encounterCodexPage` flag and the page's text is rebuilt from them.

### `encounter.tableForHex(hex, { hour?, moon?, scene? })`

Added in 1.11.0. The roll table the book intends for a hex, the same one every
encounter check rolls, so another module (Shadowdark Extras' hex fog) can roll
it too. Resolves to the `RollTable` document, or `null` when nothing answers.

`hex` is `{ num?, terrain, zone?, features? }`:

- `terrain` is the hex's terrain word (`forest`, `arctic sea`, `river` for a
  river tile). Only terrain picks a column.
- `features` is the tag store's list (`["river", "coast"]`) or an Extras
  record's (`[{ type: "coast", ... }]`). Only `coast` counts: in a region whose
  imported grid prints a Coast column, a coastal hex rolls on it.
- `zone` is the region name. Left out, it comes from the print's region scan
  by `num`, as the map overlay and the Extras hand-off read it.
- `num`, the published hex number, also places the hex in the northern or
  southern half of its region's rows, for grids printed as `N. Ocean` /
  `S. Ocean`. Without it that split cannot be decided.

The order is: the region's printed column (from the imported *Encounter Zone*
grids), else the table mapped to the terrain under **Tables by terrain**, else
the active table. Day and night columns (`Swamp, Day` / `Swamp, Night`) are
read at the call: `hour` (0–23) overrides the world clock, night being 18:00
to 06:00 (fixed, on a 24-hour day; a world clock that never advances sits at
00:00, which is night). These are the book's check halves, not the sunset of
`time.sun()`. A moon column (`New Moon`, `Full Moon`) takes over on its night:
since 1.12.0 the phase comes from [`time.moonPhase()`](#time--season-day-and-night-sun-moon-and-anchors),
so a Myre Swamp hex on a new-moon night rolls *New Moon*. `moon` (`"new"`,
`"full"`, or `null` to leave it undecided) overrides the clock.
`scene` names the scene whose region scan answers (default: the one being
viewed, or the world's only scanned print). The region names, like the ground,
come from the rows of the scene's own book: a scene no print claims gets no
names from a borrowed scan, only the GM's own region fixes.

## `encounterMaps` — battle maps for encounters

Takes a travel encounter to a battle map: the scene is made or reused, the
party's tokens and the rolled monsters are placed on it, and its art starts
loading on every player's computer. GM-only, except `pick`, which only asks. All
five calls return promises, and each part of the feature loads the first time
it is called.

```js
const api = game.shadowdarkEnhancer;

// The flow the Battle map button runs. `choose: true` opens the picker first;
// without it the terrain's default map opens, and the picker opens anyway when
// the terrain is unknown or every map for it is switched off.
await api.encounterMaps.open({ enc, terrain: "forest", hex, choose: false });

// The picker alone: a promise for the GM's choice.
const picked = await api.encounterMaps.pick({ terrain: "forest", night: false, camping: false });
// → { mapId: "forest-woods", variant: "camp", night: true }   a shipped map
//   { sceneId: "k3Jx9aQz" }                                    a scene already in the world, used as it is
//   null                                                       the window was closed with nothing chosen

await api.encounterMaps.current();       // the battle in progress, or null
await api.encounterMaps.bringTable();    // the table moves to the battle map
await api.encounterMaps.returnToTravel({ keep: true, label: "Ambush at the ford" });
```

`open({ enc, terrain, hex, choose })` is what both the Encounter panel's
**Battle map** and **Choose map…** buttons and the posted chat card's button
run. `enc` is the held encounter (`uuid`, `name`, `count`, `distanceRoll`),
`terrain` the party's hex terrain key (`forest`, `river`, `arctic_sea` and so
on), `hex` the hex it is in. It resolves to what the set-up returns, or `null`
when nothing was set up, which includes the case where a battle is already set
up: one battle runs at a time.

`pick({ terrain, night, camping })` opens the picker window. `terrain` puts that
terrain's maps first and `night` and `camping` seed its Night and Camp
toggles. It resolves to:

- `{ mapId, variant, night }` for a shipped map. `mapId` is always the day map's
  id. `variant` is `"camp"` when Camp was on and the map has camp art, else
  `"night"` or `"day"`. `night` is whether Night was on, which a camp can be
  either way.
- `{ sceneId }` for a scene already in the world, which is used as it is.
- `null` when the window was closed without a choice.

Only one picker is open at a time: asking again closes the earlier one, whose
caller gets `null`.

`current()` resolves to the battle in progress as `{ battle, scene }`: its record
(`id`, `status`, `mapId`, `sceneId`, `variant`, `terrain`, `tokenIds`, `combatId`,
`encounter`) and its scene. The battle is *staged* once set up and viewed by the
GM only, and *live* once the table is brought. It is `null` once the table has
returned to travel.

`bringTable()` makes the battle's scene the active one for everyone and makes its
combat, not started. `returnToTravel({ keep, label })` ends the combat, takes down
the tokens the battle placed and puts the table back on the scene it came from.
With `keep`, a shipped map is copied first, tokens and all, into the *Saved
encounters* folder (named `label`), and nothing is taken down if the copy fails; a
scene from the world is not copied and keeps its tokens. If the combat cannot be
ended, or some tokens cannot be taken down, it stops and keeps the battle, so the
call can be made again. Both act on the battle in progress, or on the one a
`battleId` in their options names, and resolve to `null` when there is none or the
call was refused or stopped.

The GM's choices are stored in two world settings, which are part of the
contract (worlds hold them): `encounterMapPrefs`, `{ [terrain]: { pinned: mapId |
null, disabled: mapId[] } }`, written only by the picker's pin, Pick at random
and switch-off controls; and `encounterMapPreload`, a boolean in Configure
Settings. What the Battle map button opens for a terrain follows the saved entry:
with none saved, the library's first map; with a pin that is switched on, the pin;
with an entry that has no such pin, a random one of the maps that are switched on
(the GM's choice of random). The picker marks the same default the button opens,
and shows Random on each map in the draw when the choice is random.

## `loot`

```js
// GM-only: generate a treasure hoard for a level, post a claimable chat card.
await api.loot.generateHoard(5, 2);
// Rewrite loot RollTables so rows are real compendium items:
await api.loot.linkTables();        // all loot tables (or pass one table)
// (Note: Recognized source-qualified treasure tables route through their
//  dedicated materializers before the general system-first index — CS3 Sea Wolf
//  Plunder (D4) and CS2 Dead Bandit Loot (D5) mint 20 generated Items each in
//  sde-items and preserve the full source phrase as the TableResult display;
//  CS1 Diabolical Treasure (D6) mints 20 identification-gated Items and reduces
//  the cartesian 20×20 generator to 20 name-only 1d20 results.)
api.loot.open(); api.loot.openSetup();

// Resolve one loot row's text to a compendium Item — exact/alias only (A7).
// Returns the whole decision, so an ambiguous row is distinguishable from an
// unmatched one. Async because it builds the Item index from installed packs.
const hit = await api.loot.resolve("Dagger (1 gp)");
// → { status: "exact", query: "Dagger", uuid, name, matched }   // exact/alias carry a link
//   { status: "alias",  ... }  // alias tier: article/count, trailing parenthetical, final-word plural all folded (anchored only)
await api.loot.resolve("Sealed bottle of rare river-valley wine (25 gp)");
// → { status: "unresolved", query: "…" }                        // generic containers are refused — not a containment search
await api.loot.resolve("3 bolts (2 gp)"); // when both "Bolt" and "Bolts" exist
// → { status: "ambiguous", query: "3 bolts", candidates: [{uuid,name},…] }
await api.loot.resolve("Bolts"); // exact tier wins first, so just "Bolts" resolves as "exact"
```

`resolve` is **whole-name and anchored**. It tries the priced-row-as-a-name `exact` tier first (case/spacing/curly-quote folded, trailing sentence punctuation and `each` stripped to a fixed point — `Dagger (1 gp).` is still exact), then anchored `alias` normalizations at the start, end, or final word — these can compose, e.g. `2 daggers (steel)` folds count, parenthetical, and plural together — each remaining anchored, none ever becoming containment. Nothing else matches: interior-word containment (`river-valley wine` → `Bottle`, `flask of oil` → `Flask`) is structurally unreachable, and a row that lands on more than one distinct Item at the same tier is `ambiguous` and also resolves to nothing (two plausible answers is not a confident match, and picking one by index order would be the containment bug again). The **candidate index is system-first** (built by `LootLinker.buildItemIndex`): system Item packs come before world/module packs (including `world.shadowdark-enhancer--items`), so on a same-name clash a system Item wins — imports fill gaps. The index is session-cached; call `api.linker.invalidate()` after bulk compendium changes. `api.loot.resolve` reads the same session cache as `loot.linkTables()` and the five `findLink` consumers (merchant shop, treasure classification, loot generator, roll-table catalog, importer-hub paste preview), which all share the `exact`/`alias`-confident `null`-or-link shape; `resolve` is the caller that needs to distinguish `ambiguous` from `unresolved`.

### `loot.generated` — stable identity and replace-always reconciliation

Generated treasure Items (starting with Sea Wolf Plunder in D4) live only in
`world.shadowdark-enhancer--items` and are identified by **`flags[\"shadowdark-enhancer\"].generated === true`
plus a stored bookkeeping block — both halves required**. Their identity is
`source + canonical name` (FNV-1a/32 `id` plus a `key = \"<canonical source>:<normalized name>\"`;
source via `sourceKey`, name via `curatedNameKey`). Renaming a definition
creates a **new identity** — the old Item is not deleted. Outside that pack or
without that flag, ordinary imported Items still obey A3 provenance; a name
collision with a generated Monster Spell (`flags[MODULE_ID].monsterSpell.generated`,
which shares this pack since A1) is a **preserve-on-conflict** refusal, not a
takeover, and is reported as `name-collision` with `monsterSpell: true`.

```js
// Pure, synchronous. "" when either half is missing or blank.
const id = api.loot.generated.identity("CS1", "Brass Whistle");
// → "fnv1a32:2cd3bf2b" | ""

// Pure, no-write — the whole rerun decision for a definition set (A7).
// Source precedence per definition: `item.source` → `{source}` → `flags[MODULE_ID].source`.
const plan = await api.loot.generated.plan(desired, { source: "CS1" });
// → { pack: "world.shadowdark-enhancer--items", boundary: true,
//     create: [{id,name,payload}], update: [{id,name,payload,documentId,definitionMoved,documentMoved}],
//     unchanged: [{id,name,payload,documentId}],
//     refused: [{reason,name,id?,documentId?,storedKey?,desiredKey?,duplicateKey?,monsterSpell?}], boundary }
// refused[].reason is one of: "out-of-boundary" | "no-identity" | "duplicate-definition"
//   | "duplicate-document" | "name-collision" | "identity-collision" (32-bit id hit, discriminated by key)
// update[].definitionMoved / documentMoved are the two witnesses: the stored fingerprint
// vs the definition's fingerprint, and the stored document projected onto the declared
// shape vs the desired content. Either true triggers an update. Unchanged means both false.
// ActiveEffects: `priority` omitted in the definition means Foundry's default 20; an
// explicit `priority` is authoritative. Undeclared top-level flag namespaces (e.g. SDX
// alignment) are carried forward; `folder` is placement and is left alone; unchanged
// non-empty effects do not churn embedded ids. A plan outside the managed pack sets
// `boundary: false`, writes nothing, and refuses every definition as `out-of-boundary`.

// Apply it. GM-only; reads live pack docs, plans again, writes sequentially.
// Pack lifecycle: missing pack is provisioned via `ensureLootPack()` (then reconciled),
// an empty pack reconciles and creates, only a non-GM returns `null` with a warning;
// `plan` returns `null` when no pack exists for a pure preview.
// Returns the plan plus write counts; failures are reported, not swallowed.
const result = await api.loot.generated.reconcile(desired, { source: "CS1" });
// → { plan, created, updated, unchanged, refused, failures: [{reason,id,name,documentId,error}] }
// failures[].reason is one of: "create-failed" (Item.create returned falsey) |
//   "missing-target" (target vanished between plan and apply) |
//   "update-failed" (throwing replace). Each also carries `error: string|null`.
const plan2 = await api.loot.generated.plan(desired, { source: "CS1" });
// When `findSuitePack("sde-items")` cannot find a pack, `plan` returns `null`
// (a pure preview has no pack to preview). Only a non-GM `reconcile` also
// returns `null`; a missing `reconcile` pack is provisioned, an empty one creates.
// The operation is sequential and RETRYABLE, not transactional: a failed create
// is retried as a create next run, a missing target is re-planned, and a throwing
// update is reported while the rest of the batch continues. One case is not
// self-healing: if the update falls back to create-then-delete and the delete
// fails, the pack holds two documents with one identity; the next plan reports
// it as `duplicate-document` for GM cleanup rather than healing it.
// A notification aggregates refused + failed names when either is non-empty.
```

## `tables`

```js
// Registry queries (all synchronous):
api.tables.all();                 // every registry row
api.tables.byGroup("loot");       // rows in one group
api.tables.groups();              // the group ids
api.tables.lootTables();          // loot-flagged tables
api.tables.encounterTables();     // encounter-flagged tables
await api.tables.organize(opts);  // GM-only: file tables into their folders

// Windows (async — these UIs parse on first open):
await api.tables.openHub();               // the Importer Hub (one scrolling view;
                                          //   the legacy tab argument is ignored)
await api.tables.openClassImporter();     // dedicated Class Importer workspace
await api.tables.openSpellImporter();     // dedicated Spell Importer workspace

await api.tables.enrich(uuid, "encounter"); // one table → monster links + inline dice
                                           // (+ contextual checks on CS3 Arctic Sea)
await api.tables.relinkAll();              // GM-only sweep: managed sde-tables
                                           // re-linked to imported monsters/items
                                           // (idempotent, link-preserving)
```

`openHub(tab, seed)` keeps its legacy signature for back-compat, but the hub has
been a single tabless view since the 0.11.x rework — `tab` is accepted and
ignored. A `seed` still forces the paste box's type, source and contents.

Encounter table enrichment (`api.tables.enrich(uuid, "encounter")` and `api.tables.relinkAll()`) transforms bare dice to `[[/r ...]]` rolls and links recognized monster names to `@UUID` compendium references. `relinkAll` sweeps the managed Roll Tables pack (`world.shadowdark-enhancer--roll-tables` / `sde-tables`), enriching tables inferred as encounter or treasure while skipping other table shapes. For the *Cursed Scroll 3* Arctic Sea Encounters table (recognized by manifest ID `cs3-arctic-sea-encounters` or its CS3-scoped name), it additionally transforms DC expressions (`DC 15 DEX`) into clickable `[[check 15 dex]]` controls. Unrelated encounter tables leave DC expressions as unmodified prose. Re-running enrichment on an already enriched table is idempotent (`updated: 0`).

The same pack sweep is debounced and scheduled automatically after successful monster and item import batches, so calling `relinkAll` by hand is normally unnecessary.

## `bundle` — suite export / import

All GM-only. The bundle is one self-contained JSON of every managed
compendium pack (documents keep their `_id`s; legacy references are remapped
at export). Pre-consolidation (format-1) bundles containing a legacy
`packs.monsterSpells` payload are automatically restored into `sde-items` under
the `Monster Spells / <source>` hierarchy, with explicit failure reporting
rather than silent omission. `apply` skips documents that already exist —
idempotent, never overwrites.

```js
const bundle = await api.bundle.build();   // object (no download)
await api.bundle.export();                 // build + browser download
const report = await api.bundle.apply(bundleObject);
// → { ok, created, skippedExisting, failures, packs: {...} }
```

## `mutator`

Reads the GM's **own imported** Core Rulebook matrices (Monster Generator d20×4,
Make It Weird d12×3) from the managed `sde-tables` pack — there is no shipped
catalogue. Results are applied conservatively as descriptive `NPC Feature`s only
(no stat/attack/movement/spellcasting/name inference).

```js
// Async — structured state + dynamic columns/results for both sets:
//   { generator, mutations } each with
//   { state: "locked"|"partial"|"ready"|"ambiguous"|"invalid", ready, columns: [...] }
const cat = await api.mutator.catalog();
const combat = cat.generator.columns[0].results;   // [{ manifestId, tableUuid, resultId, range, columnKey, columnLabel, text }]

// Create a variant copy from validated imported-result references. Old static
// string ids (e.g. "giant") throw a deprecation error BEFORE anything persists.
const refs = [{ manifestId: combat[0].manifestId, tableUuid: combat[0].tableUuid, resultId: combat[0].resultId }];
await api.mutator.create(baseActorUuid, refs);            // → new world actor
await api.mutator.createFromResults(baseActorUuid, refs); // alias
```

New actors record provenance **version 2** under `flags["shadowdark-enhancer"].mutation`
— stable references only (`manifestId`, `tableUuid`, `resultId`, `range`, plus
`baseUuid`/`baseName`/`createdAt`), never source prose. Version-1 provenance on
older actors is left untouched.

## `monsterSpells`

The Monster Spell Library copies embedded monster `Spell` items into the GM-only
**Shadowdark Enhancer — Items** world compendium under `Monster Spells / <source>`.
Source Actors keep their embedded spells. Attaching a library entry in Monster
Creator creates another embedded copy on the destination NPC; it never creates a
live compendium link.

```js
const sources = api.monsterSpells.listSources();
// [{ id, label, version, pack }, ...]

// Read-only: scan selected sources and compare them with the current library.
const preview = await api.monsterSpells.preview({
  sourceIds: ["shadowdark.monsters", "world.shadowdark-enhancer--actors"],
});
// preview.operations → { create, update, unchanged, conflict, stale }

// GM-only interactive flow: choose sources, review the dry-run, then write.
await api.monsterSpells.refresh(); // Build/Refresh Monster Spells
```

Refreshes reconcile by provenance rather than by spell name. Generated copies
are filed into `Shadowdark Enhancer — Items / Monster Spells / <source>`. Worlds
with content in the legacy `world.shadowdark-enhancer--monster-spells` pack are
automatically migrated on activation by the primary GM: generated copies are
consolidated, hand-authored GM items move to `Monster Spells / Other Sources`,
existing edits and art are preserved, and the retired pack is left
empty-but-present for one release as a visible deprecation and compatibility
shell (moved documents receive new IDs in `sde-items`, so legacy document UUIDs
do not resolve). Re-running the migration or refresh is safe and idempotent.

On each world activation, the single active GM automatically checks the
version-gated refresh (`monsterSpellSyncVersion`) and reconciles Shadowdark Core
and the managed Enhancer Actor source once per module version; a successful
Importer Hub monster create/replace reconciles the managed Enhancer Actor source.
Automatic syncs queue behind an in-progress refresh. The interactive refresh
remains available for reviewed recovery. Identical spell definitions consolidate
with all source monsters recorded. Automatically maintained entries use `Spell
Name - Monster Name`; same-name definitions that differ remain separate and add
tier/source detail when needed. Generated entries with curated edits preserve both
their content and edited name and are marked as conflicts; stale entries are
reported but never deleted. Validation warnings report suspicious DC, dice,
duration, and damage-formula mismatches without rewriting source content.

## `monsterCreator` / `forge`

```js
api.monsterCreator.open();   // Monster Creator window
api.forge.open();            // Magic Item Forge window

// Phase-1 Core magic-item tables (weapons & armor) — read-only.
await api.forge.catalog();            // live { magic-weapon-base, …, magic-personality-detail }
                                      //   state per set: locked|partial|ready|ambiguous|invalid,
                                      //   with per-table readiness + (when ready) rolled/selectable
                                      //   results read from your OWN imported sde-tables.
api.forge.sets();                     // set metadata (ids, child tables, formulas, domains, pages)
api.forge.buildSetSeed("magic-weapon-base");     // Importer-Hub seed for a whole set (base = bundle,
                                                 //   all-or-nothing; riders/personality = per-table)
api.forge.buildChildSeed("core-weapon-benefit"); // Importer-Hub seed for a single child table
```

The Forge's **Core Rulebook tables** mode drives Weapon/Armor recipes off these
imported tables. Only an unambiguous whole-result `+N` (0..3) from a *Bonus*
table is mechanized (weapon = two transferring Active Effects, armor =
`system.ac.modifier`); Feature/Benefit/Curse/Virtue/Flaw/Personality are escaped
descriptive riders (marked non-automated); the rolled Type is a base-selector
hint only. Forged items store **provenance v2** (refs only — `manifestId`,
`tableUuid`, `resultId`, `range` + automation summary), never source prose;
selections are re-validated against the live pack immediately before creation
and fail closed. No persistent raw-prose API is exposed. Manual forging is
unchanged. Potion / Utility / Scroll / Wand Core-table automation is out of
scope for Phase 1.

## `forgeLoot` — preview-first generator shell

Opens the shared GM-only Forge & Loot shell. The shell **hosts previews
supplied by a registered generator adapter**: it presents the adapter's
immutable seeded preview and keeps all persistence behind the adapter's commit
boundary. The shell itself does not generate NPCs or write world documents.
Preview, reroll, and cancel do not write; approval rechecks the active
GM/source snapshot and consumes the exact preview once. NPC and Rival Crawler
rules are supplied by later generator packages — today the `npc` and `rival`
adapters are disabled placeholders.

```js
await api.forgeLoot.open();
// Choose the adapter and seed when opening (rules arrive in later generator
// packages; the current npc/rival adapters are disabled placeholders).
await api.forgeLoot.open({ generator: "npc", seed: "session-01" });
```

### Internal foundation seams

The Forge & Loot subsystem relies on internal, pure, and read-only helper
modules under `scripts/forge-loot/`. These modules do not expose public API
namespaces, do not write Actor documents to Foundry, and follow strict
boundaries:

- **Class readiness audit (`class-readiness.mjs`, G3):** Read-only audit of
  Core and imported Class documents against character-generation rules.
  Evaluates talent tables, hit dice, spellcasting metadata, and choices into
  stable blocker and warning diagnostics with a bounded defect queue.
  Schema-default empty spell grids (where all nested cells are null/blank) are
  recognized as non-caster defaults, while meaningful leaves, casting ability,
  or explicit caster flags serve as caster evidence.
- **Managed Rival Classes table (`rival-class-table.mjs`, G2):** Derives and
  maintains a single flag-identified RollTable in `sde-tables` from the G3
  report. Core precedence applies before eligibility on same-name collisions;
  ineligible classes are excluded; manual row edits are replaced with a warning.
- **Supporting-table registry (`supporting-tables.mjs`, G8):** Internal
  manifest-stamped registry resolving NPC and Rival table inputs, including the
  three Signature Tactics alignment children. Tolerates GM renames, fails
  closed on missing/foreign/duplicate/loose-name candidates, and allows exact
  Core UUID fallback only for ancestry and alignment. Table Hub remains the
  creation path.
- **Advancement planning engine (`advancement-engine.mjs`, G6b):** Pure
  deterministic planner advancing complete level-1 Player plans through
  levels 2–6 with injected RNG, G6a choice resolution, bounded duplicate and
  recursion handling, and replacement-effect materialization. Tagged failures
  return no committable Actor data; it writes no Foundry documents and serves
  as an input seam for future G7 party assembly.

## `tokenArt` — monster compendium art

Re-skins Shadowdark NPCs with art **referenced by path** from art modules already
installed under `Data/modules` — nothing is ever copied, bundled, or
redistributed. A source module must be *installed*, but does **not** need to be
*enabled*. Write operations are GM-only.

```js
await api.tokenArt.openManager();     // the multi-source per-monster manager
api.tokenArt.open();                  // legacy single-source dialog

// Compendium-art overlay — skins every future monster drag. Injected at
// runtime, so no world relaunch is needed.
await api.tokenArt.applyToCompendium();
await api.tokenArt.restoreCompendium();   // turn the overlay back off
```

### Re-skinning placed tokens

```js
// Defaults shown. GM-only; returns null for non-GMs.
await api.tokenArt.apply({
  scene: true,       // update tokens on scenes
  actors: true,      // update actor prototype tokens
  portraits: true,   // update portraits too
  dryRun: false,     // report without writing — run this first on a big world
  minScore: 0.5,     // fuzzy-match floor
});
// → { tokens, portraits, kept, skipped: [...] }
//   plus `missing: true` when dnd-monster-manual isn't installed
```

### Catalog and matching

```js
// Every source + every monster's per-source options:
const cat = await api.tokenArt.catalog();
// → { sources: [{ id, label, kind, credit, count }],
//     byMonster: [{ id, name, options: [{ source, token, portrait, tokenObj }] }] }

const plan = api.tokenArt.resolveCatalog(cat);
// → { tables, chosen, stats: { total, mapped, perSource } }
await api.tokenArt.applyResolved(plan.tables);

// Full cross-source file library — every token file, not just name matches.
// Powers the manual image browser for monsters nothing matched. Includes
// auto-discovered modules and GM-configured manual Browse folders (source: "manual-folder:<path>").
const lib = await api.tokenArt.library();
// → [{ source, label, file, token, portrait, tokenObj }]  (priority order, then manual folders)

// Pure single-source match, no writes:
const sets = await api.tokenArt.buildFileSets(source);
api.tokenArt.resolve("Brain Eater", sets, source, 0.5);
// → { token, portrait, score } | null
```

Matching tries a source's own Shadowdark map, then exact name, then **semantic
aliases** (Shadowdark renames several D&D creatures — *Brain Eater* also tries
*Mind Flayer* / *Illithid*), then fuzzy match above `minScore`. Auto-discovered
built-in sources include *Monster Manual*, *Player's Handbook*, *Pathfinder: Monster Core*,
*Pathfinder: Character Gallery* (`modules/pf2e-tokens-characters`, carrying approved
attribution *"Portrait, token, and subject artwork from the Pathfinder Tokens: Character Gallery"*),
and *Community Tokens*. The catalog includes managed imported NPCs and mounts
(`world.shadowdark-enhancer--actors`), where 16 exact reviewed picks receive curated art
(`origin: "curated"`) while 63 reviewed-unmatched identities suppress automatic fuzzy mapping.
A hand-picked per-monster override or valid explicit source override always beats source priority
(an invalid or missing override suppresses automatic fallback and never falls through to fuzzy art).
Named manual Browse folders are Browse-only: they appear in `library()` for manual picking, but are
excluded from `catalog()` and automatic matching (`resolve()`). When re-skinning placed
tokens, the manager combines broad prefixes for active sources with exact
manager-owned file path witnesses (`managedPaths`), allowing previously picked
art to transition across folder edits/removals while protecting custom art at
other paths under former roots.

## `merchant` — shop window & transaction log

The GM opens a shop that appears for **all connected players at once**. Buying
and selling settle against each actor's `system.coins`. Every transaction is
serialised on a single processing client, so concurrent buys can't double-spend
or oversell.

```js
// GM-only. mode: "compendium" (a curated catalog) | "actor" (an NPC's own stock).
api.merchant.open({ mode: "actor", actorId });
api.merchant.open();                    // defaults to { mode: "compendium" }
api.merchant.close();                   // closes it for players too

api.merchant.openLocally();             // open just this client's window —
                                        //   players may use it once the GM has
                                        //   marked the shop available

api.merchant.getLog();                  // → [{ player, action: "buy"|"sell", ... }]
await api.merchant.clearLog();
```

`open()` shows the window to the GM only; players get it when the GM clicks
**Open for All**. `openLocally()` on a player client reads the availability
snapshot the GM published, so it needs no round trip — and warns if the shop
isn't currently available.

The sell ratio and shop name are world settings edited **in the shop window**,
not in Foundry's settings UI (`shopSellRatio`, default `50`; `shopName`, default
`"The Merchant"`).

## `carousing` — native basic outings and independent history

`api.carousing.open(partyUuid)` opens the native window from the Party's Carouse
button. `state(partyUuid)` reads `{config, current, history}` from the Party's
`carousing` flag; `isOpen()` is the downtime overlap gate. `request(partyUuid,
action, data)` uses the existing authenticated active-GM relay. A Party owner
may begin/start/resume/cancel; only each PC's OWNER may select and confirm that
PC's attendance. The Party owner picks the one party-wide tier with `tier` (`{ tierId }`, setup only; it resets every confirmation). Party ownership never authorizes spending
another PC's coins. The GM selects event, outcome, benefit and mishap RollTable UUIDs and manual
settlement kind/place with `configure`; an empty outcome resolves the first imported book's
outcome table by manifest id, not name (Core, then Western Reaches, then Cursed Scroll #6), and an
empty event, benefit or mishap follows the outcome table's book. A `configure` that changes the
outcome table clears the saved event, benefit and mishap tables unless the same call names them.
The window itself only asks which book (and the settlement); the UUIDs are for API callers and
for worlds that saved tables of their own. Event rows are
`Cost | Event | Bonus`; basic outcomes are `Outcome | Benefit` and real ranges. An
outcome table whose rows are `Mishaps | Benefits | % Modifier | XP` makes the night
expanded: the d8 total picks the row, and each benefit and mishap it lists is a d100
plus the row's % modifier on the Benefit or Mishap table, which must cover 1-100. An
expanded result is `{ mode: "expanded", total, xp, modifier, benefits[], mishaps[] }`.
No default book outcomes are shipped.

The chosen tier cost is a group total split between the joining PCs in whole gp, the remainder charged one gp at a time to the first in list order (100 gp among 3 is 34, 33, 33); each pays their share from their own purse.
Preflight checks all confirmations, table coverage, funds, settlement limits,
downtime overlap and the 14-game-day actor cooldown before charging. The cooldown is read from the world time
recorded on each paid outing (`carousingProgress[logId].world`); the GM may allow one outing inside it with
`request(partyUuid, "cooldown", { value: true })` (setup only, GM only, saved as `current.ignoreCooldown`).
Explicit unconditional positive XP/Luck gains, signed renown and carried-coin
percentage loss are concrete automatic effects. XP/Luck extraction accepts
`Gain/Earn/Receive N XP`, `Gain/Earn/Receive N luck tokens` (including `a`/`one`),
or an explicit `+N` reward, with a shared gain across `and`. Bare quantities,
losses, negative, negated, conditional or custom reward phrasing are not awards;
the original result remains visible for GM adjudication. Narrative/custom, gear/debt and, in basic carousing, expanded
holiday effects remain visibly marked GM actions; an expanded night applies a holiday's extra benefit, extra mishap and
benefit bonus or advantage itself and leaves its chance events to the GM. Basic rolls include tier, the holiday event bonus and
the existing renown bonus once. Time uses `advanceOffDuty`, with one saved target
time and group duration equal to the highest chosen tier/base holiday bonus,
minimum one calendar day. No rations or survival travel clock are run.

Saved participants, rolls and actor-local `carousingProgress[logId]` markers
protect reload/Resume. XP and renown markers commit with the corresponding
actor changes through their existing award helpers. Independent history is
saved before reporting; one stable `logId` upserts Session Recap. Reporting
failure never rolls back an applied effect or makes it eligible again.
GM-only `request(partyUuid, "importHistory", {entries})` imports normalized
legacy recap-shaped nights once by `logId`, marked `historyOnly`; they are never
assigned as the current outing, charged or awarded. There is no hidden SDX
journal watcher. Explicit old feed compatibility calls remain available.

Works with or without SDX: Extras' Carousing defers to this flow when the
Enhancer is active. Needs no tokens or map. No live deployment is implied by this API.

## `camping` — internal task setup slice

`camping.open(actorOrUuid)` opens one persistent native PC task setup/results
window for a visible native Party. Owners choose their own PCs; a Party owner
locks tasks and resolves fire and effects over the authenticated GM relay.
This internal slice stops at saved results awaiting nutrition and rest. It
does not grant rest, advance time or replace Overland's executor. Cook HP is
an internal post-eligible-rest seam, not a public free-healing operation.

## `party` — native Party roster and window

`party.list()` returns visible Party actors (including unadopted SDX Party types).
`party.open(actorOrUuid)` opens an explicit actor; a bare call offers the party
picker. `party.select(ref)` selects the activity's party on this client and
`party.selected()` returns that choice, a single controlled party or the only
visible party; it never guesses the first of multiple parties.
`party.members(ref)` returns the saved explicit UUID roster, including unresolved
references. Pass `{charactersOnly: true}` for world Player actors only.
`party.adopt(ref)` copies a flagged NPC's roster into the versioned Enhancer flag
in place, preserving actor/items and SDX flags. Unknown reads refuse adoption.
SDX `type: "Party"` remains unadopted. `party.add(ref, memberUuid)` and
`party.remove(ref, memberUuid)` edit only membership; the caller must own the
Party, and adding a character requires character ownership. Removing never
deletes an actor, token, item or history.

`party.configureMovement(ref, changes)` persists the owner's `leaderUuid`,
`followLeader` and fixed `formation.slots` in `partyData`. Mounts never take a
formation slot or follow the leader; a saved `includeMounts` is ignored. The
sheet's emblem is the Party actor's `flags.shadowdark-enhancer.partyEmblem`
(`{ icon, color, iconColor }`, an icon from `icons/game-icons/party/` and six hex
digits); a missing or unknown value draws the amber lantern. Whoever owns the
Party may write it, as for the roster: a player's pick is dressed onto the Party's
portrait and tokens by the active GM, because Foundry refuses a player an upload.
`party.movement(ref, action)` accepts `deploy`, `gather`, `toggle` or `resume`;
owners automatically use the authenticated active-GM relay for scene-token writes.
Actions refuse combat and a mismatched authority scene rather than testing the
wrong walls. `party.movementStatus(ref)` returns deployment and visible pause
information; `token` is the Party token on the level this client is viewing, and is null when there is none there, which no longer
changes `reason` (`"free"`, `"combat"` or `""`), because following needs only the
members' own tokens: a move of the token of the character a Party names as its
leader moves the other members' tokens on that scene. `party.movement` still
needs the Party token. Gather preserves linked Actors and canonical token configuration;
release reuses a scene token or its saved id/configuration. Following uses native
V14 committed movement, marks follower operations, and does not price aggregate
travel. Pauses and fresh-path Resume are distinct from the remembered follow choice.

## `partyXp` — party XP awards

Shadowdark RAW: treasure and quest XP is awarded to **each** character in full,
never divided. Writes only `system.level.xp` — it never touches
`system.level.value`, so nobody is auto-levelled; characters over the threshold
are merely *flagged*.

```js
// GM-only. Omit actorIds to award to the whole party.
const results = await api.partyXp.award(40, { actorIds: [...], label: "Dragon hoard" });
// → [{ id, name, level, before, added, after, readyToLevel }]  | null if refused
```

`award` posts a summary chat card, then fires a public hook:

```js
Hooks.on("shadowdark-enhancer.partyXpAwarded", ({ amount, label, results }) => { … });
```

```js
api.partyXp.open();                        // the Party XP window (GM-only)

api.partyXp.xpOfItem(item);                // → { xp, source: "flag" | "score" }
await api.partyXp.assignToItem(item, 25);  // tag an XP value onto an item → boolean
```

`xpOfItem` prefers a **tagged** value and falls back to the item's loot-quality
score (derived from its cost and whether it is magical). `assignToItem` requires
GM, or ownership of the item.

The level threshold is `10` XP by default (`XP level-up thresholds` setting).

## `recap` — session recap

A per-session tracker tied to the crawl lifecycle: starting a crawl begins or
continues a session, ending one saves, pauses, or discards it. In a multi-GM
world **only the active GM records**, so nothing is double-counted.

```js
api.recap.open();               // the Session Recap window
api.recap.isActive();           // → boolean (sessionState === "active")
api.recap.formatForDiscord();   // → Discord-flavoured markdown string

const data = api.recap.getData();
// → { sessionState: "inactive" | "active" | …, sessionStart,
//     loot: [], sales: [], purchases: [], xp: [], combats: [],
//     encounterChecks: [], playerStats: { [actorId]: {...} } }
```

Every logged entry is stamped with the real time (`timestamp`, ms, and `time`,
"14:05") and, since 1.12.0, the in-game time: `worldTime` (seconds) and
`gameTime`, the date as [`time.format()`](#time--season-day-and-night-sun-moon-and-anchors)
writes it (both `null` without a world clock). Entries logged before 1.12.0
have no in-game time. Carousing upserts keep the stamp of their first capture;
native nights push directly, with no hidden SDX journal watcher.

Each entry in `playerStats` carries:

```js
{ name,
  attacks: { hits, misses, nat20s, nat1s },
  saves:   { passes, fails, nat20s, nat1s },
  rolls:   { total, sum },
  damageDealt, damageTaken, … }
```

**Treat `getData`'s result as read-only.** It is the live setting value with
defensive migration applied for older payloads; mutating it persists nothing and
risks desyncing the in-memory copy. All internal writes go through a serialised
queue, so rapid combat events can't interleave and drop increments.

Logging is driven by the features themselves (loot claims, merchant
transactions, XP awards, encounter checks, combat) — there are no public
`log*` entry points, and every logger no-ops when no session is active.

## `charBuilder` — guided character creation

```js
api.charBuilder.open();      // Character Builder window (singleton — an already-
                             // open builder is brought to front, not replaced)
await api.charBuilder.open({ actor });  // edit an EXISTING character: GM or owner
                             // only (others get the not-permitted message and
                             // null). Loads the character with a frozen baseline;
                             // Finish reads the live actor again, shows the diff,
                             // takes a before-image, writes only what changed,
                             // then reloads the builder from the actor (a fresh
                             // baseline). A blank actor starts a fresh build.
                             // The builder can also level the character up one
                             // level (level, base HP maximum, XP, the level's
                             // talent and new spells); see the wiki page.
await api.charBuilder.appClass();  // the ShadowdarkCharBuilder Application class
await api.charBuilder.describeActor(actor);  // read-only: logs what the builder
                             // would load from an existing actor and what it
                             // would keep as-is; returns the summary (null for
                             // a blank actor). Writes nothing.
await api.charBuilder.takeBeforeImage(actor);   // save the character's builder-
                             // writable fields (incl. level, base HP maximum and
                             // XP) and every item's source as ONE
                             // actor flag (`builderBefore`, latest only);
                             // returns describeBeforeImage
await api.charBuilder.hasBeforeImage(actor);    // boolean
await api.charBuilder.describeBeforeImage(actor); // { at, items, sessionId,
                             // version } or null
await api.charBuilder.restoreBeforeImage(actor);  // GM or owner only: put the
                             // character back to the image. Returns
                             // { restored: true, created, deleted, updated },
                             // or { restored: false, reason: "none" | "notOwner" }.
                             // The image is kept, so a restore can be repeated;
                             // throws IncompleteError if a step did not land
                             // (call again, it does only what remains).
```

Editing an existing actor (`open({ actor })` above, reached from the Player
sheet's header button, the Actor directory's "Edit in Character Builder" entry
and the API; the builder's footer has Undo last save; internal modules under
`scripts/char-builder/`, not on the API object): `hydrateState` reads the actor
into a builder state with a frozen baseline, `planCommit(existing, state, live)`
decides what Finish would change, and `applyPlan(actor, plan)` writes it.
**One Finish per baseline:** a plan is measured from the baseline the builder
opened with, so after `applyPlan` returns (complete, or after an
`IncompleteError` the caller gives up on) the caller discards `existing` and the
builder state and re-hydrates from the live actor (fresh baseline and
sessionId). Only inside one attempt is a retry safe: re-plan from the live
actor with the same builder state and apply again; a created item carries a
`builderRow` marker, and one that is already on the actor counts as created. A
quantity edit on a row an earlier Finish created is out of contract. Two
overlapping `applyPlan` calls on one actor are refused with
`ApplyInProgressError`. The builder's Finish does exactly this: it takes the
before-image, applies the plan, and re-hydrates from the live actor whether the
plan completed or threw `IncompleteError` (the message then names what did not
land). Every field Finish can write is in the before-image's `ACTOR_KEYS`, so
`restoreBeforeImage` covers it; add any new actor field there too.

> Since the lazy-load pass, heavy feature UIs (builder, importer hub, forge,
> loot apps, encounter roller, token-art manager) parse on first open instead
> of at `init`. Their `open()` API calls are now async (they were already
> fire-and-forget for every known caller). The former sync `charBuilder.app`
> class handle is replaced by the async `appClass()` accessor — a sync handle
> would have forced the whole builder tree eager again.

The builder is player-usable: it commits through the Shadowdark system's own
creation path, and a player without actor-create permission is handed off to
the GM via the system socket (the GM must be connected).

## `downtime` — between-crawls activities

The downtime window: pick a source book and a character, attempt an activity,
pay its cost, roll the check, read the outcome. A GM can also run it as a table
session, where each player picks their own activity and rolls their own dice.

```js
await api.downtime.open();   // Downtime window. A GM may always open it; a player
                             // only while a session is running (otherwise warns and
                             // returns null). Singleton — an already-open window is
                             // brought to front, not replaced.

// Table session. GM-side; all four write the `downtimeSession` world setting
// and nudge every client to re-read it.
await api.downtime.startSession("cs6");  // "cs6" | "western-reaches" — must be unlocked
await api.downtime.lockRolls();          // phase "select" → "roll": picks freeze, dice open
await api.downtime.releaseRolls();       // phase "roll" → "select": back to choosing
await api.downtime.endSession();         // closes it and greys the announcement card

api.downtime.sessionState();             // deep clone of the live session state
api.downtime.isOpen();                   // 1.22.0: true while a session is open, read fresh
```

Since 1.22.0 (#198) a session takes time:

- `startSession` rolls 2d6 once for the group and stores it as the state's
  `days`. It refuses, with a warning, while a carouse is under way in
  Shadowdark Extras: its rolls are running, or characters are dropped into its
  window for an outing it hasn't completed.
- `endSession`, once any result is settled, moves the clock `days * 86400`
  seconds through `time.advanceOffDuty(seconds, { reason: "downtime" })`
  before it closes. If that move is refused, the session stays open and
  `endSession` resolves `false`, except on a refusal marked `unknown` (the tab
  it was handed to didn't answer and may still move the clock): the session
  closes then, so a second End can't move it twice. With no results it closes
  and passes no time. `startSession` returns `null` while a session is open.
- `advanceOffDuty`'s refusal carries `unknown: true` in that no-answer case.
  Don't retry it.
- `isOpen()` is what Extras' carousing checks before it starts.

**The GM never trusts a number from a player.** A player's message carries ids
only. The active GM re-reads the skeleton, the unlock setting, the actor and the
session at handling time and recomputes the DC, the cost and the gating itself.
Even the roll total is read back off the `ChatMessage` document rather than taken
from the payload. This is the shape every relayed action in the module follows —
see [Relay trust model](#relay-trust-model).

**Ships no book content.** The module bundles only the *skeleton* — activity
names, slot labels, DCs, per-attempt costs and the mechanical deltas (renown,
XP). Every outcome string is pasted by the GM from their own copy of the book
through the Importer Hub's **Downtime** import type, and stored in the
`downtimeContent` world setting, keyed by source slug. A book with no stored text
renders as a title-only card carrying an **Unlock via Importer** button, with no
activity list, no slot labels, no DCs and no costs, because the outline itself
would be a reading of the book's tables.

```js
// The frozen hand-off contract the window's own button uses.
await api.tables.openHub("import", { downtimeSource: "cs6" });
```

Rules behaviour worth knowing before you script around it:

- The fee is charged **per attempt, success or not**, and is debited *before*
  the die is rolled. Coins move through the shared `spendFromPurse` helper, so
  denominations are preserved and a purse is never driven negative.
- A failed attempt walks that slot's DC one rung down the 9/12/15/18/20 ladder
  for the character's next try; a success resets it. Progress is per-actor, in
  `flags["shadowdark-enhancer"].downtime.steps`, keyed by slot.
- Luck tokens cannot be spent on downtime checks. Every card says so.
- **Inside a session a success is applied for real** (renown, XP and the
  level-up prompt, weapon-training effects, damage-die steps, fabricated
  scrolls / wands / potions, spell trades, advantage effects, the merchant
  extortion swing). Outcomes with no mechanical shape in Shadowdark print a
  GM-adjudication note instead of faking one. Solo mode, outside a session,
  keeps the manual **Apply** buttons.

Purchases are mirrored into the session recap as `Downtime: <slot label>`, so
downtime spend shows up in the session's purchase total.

A successful extortion arms a one-shot ±25% swing as
`flags["shadowdark-enhancer"].downtimeExtortion` on that actor. The Merchant Shop
reads it through `readExtortion` / `applyExtortion` / `spendExtortion` and
consumes it on the next completed buy **or** sell.

---

## `renown` — the fame track

Renown is the Western Reaches fame score. The **number is the system's field**,
`system.renown` on a Player actor, and the Shadowdark sheet already shows it —
this namespace adds the band ladder that gives the number meaning, the single
write path that keeps every change logged, and the GM's award dialog.

```js
await api.renown.open();            // GM award / dock dialog. Also the party roster:
                                    // every PC's renown, band, meaning and bonus.
await api.renown.open({ actorId, delta: -1, reason: "Public humiliation" });

// The one write path. GM-only — it writes the actor AND the session recap, so a
// player-side call is refused rather than half-applied. On a GM client that is
// NOT `game.users.activeGM`, the call is forwarded there and the delta applied on
// that client, so two GMs cannot lose each other's awards (see the relay trust
// model). Awaiting it awaits the remote write, and a delivery failure comes back
// as `{ok: false, error}` like any other refusal.
const r = await api.renown.award({
  actor,                  // Actor
  delta: 1,               // signed; 0 is a no-op
  reason: "A major triumph",
  source: "gm",           // "gm" | "downtime" | "level-up" | "start"
  chat: true,             // post the announcement card (default true)
});
// → { ok, before, after, delta, band, summary, error? }

await api.renown.seedFromCha(actor); // set renown to the character's CHA modifier

// The same seed, but only if this character is still owed one — what the
// `renownOnCreate` setting fires on a new character. Returns null when nothing
// was owed: the seed is already spent, renown is non-zero, or there is a log
// entry. `force` skips the setting AND the eligibility rule, for a character made
// before the setting existed or one whose CHA has since changed.
await api.renown.maybeSeedFromCha(actor);
await api.renown.maybeSeedFromCha(actor, { force: true, chat: true });

api.renown.valueOf(actor);  // integer; may be negative
api.renown.bandOf(actor);   // { key, label, max, bonus, note }
api.renown.bonusOf(actor);  // 0 | 1 | 2 | 3
api.renown.party();         // [{ actorId, name, renown, band, bonus }], highest first

// The permanent per-character log. A copy, so sorting it cannot reorder the flag.
api.renown.history(actor);  // [{ delta, before, after, reason, source, player, gm, at }]
                            // oldest change first; the last 50 per character
api.renown.historyByPlayer();
// → [{ player, net, count, entries: [{ ...row, actorId, actorName }] }], by player name
```

**The log is written in the same `actor.update` as the number**, under
`flags.shadowdark-enhancer.renownLog`, so a change that failed to apply leaves no
row and a row always carries the total it produced. It exists because
`SessionRecap.logRenown` returns early when no session is running — before it, a
change made between sessions survived only as a chat card. Rows are stamped with
the owning player at award time, so reassigning a character does not rewrite its
history. `flags.shadowdark-enhancer.renownSeeded` marks the starting seed spent.

The four bands run `≤3` / `4–7` / `8–11` / `12+`, granting a `+0` / `+1` / `+2` /
`+3` bonus. Renown has no floor and is allowed to go negative.

**The reaction bonus is never added automatically.** A character adds it only
where they would plausibly be recognised, which is a per-roll decision, so the
Encounter Roller carries a **Recognised here** toggle (off by default) and a
picker for whose renown applies. Independent of all of that, **double 1s on the
reaction dice are always hostile** — `reactionBand(total, { doubleOnes })` in
`encounter-result.mjs` short-circuits before the band ladder.

**Native basic carousing is owned by Enhancer.** Its event roll applies the
existing renown bonus once. If SDX Carousing is enabled instead, the native flow
stands down; do not add another bonus by hand. SDX's older versions also apply
carousing renown *deltas* with a bare
`actor.update({"system.renown": next})` (`applyRenownDelta`), which is why the
external-change watcher below exists.

Two triggers are wired automatically, both settings-gated, and everything else the
book lists is a judgement call that lives on the dialog as a suggestion:

- **Starting renown from CHA** — a new character is seeded to their CHA modifier,
  once. Attempted on `createActor` and again on the first `system.abilities.cha`
  change, because an actor made through **Create Actor** starts on the model's
  default 10s and gets its real scores later; a seed of +0 therefore does not
  count as spent. Active-GM only, and it refuses any character with non-zero
  renown or an existing log entry, so it cannot reset an established character.
- **Renown on level-up** — a level gain grants a point, two levels grant two.
  Reaching level 1 is excluded, because the Character Builder and the level-0
  funnel both write `system.level.value` as part of creating the character.

Beyond those, an `updateActor` watcher logs any change to `system.renown` that did
NOT come through `award`, with `source: "external"`. **`system.renown` is the
system's field, so the sheet input, a macro and other modules all write it** —
without this the log would record our awards rather than the character's renown.
Our own write is told apart by the ledger flag riding in the same update, so an
award is never logged twice. Active-GM only, measured against a per-client cache
(`updateActor` fires everywhere; `preUpdateActor` only on the initiating client),
and it posts no chat card, because whoever wrote the value already reported it.
The row is appended in its own update — the same-update atomicity guarantee
applies only to `award`, since here the number is already committed.

**Integrating a module that writes the field itself.** Calling `award` is the
better path and is what shadowdark-extras' carousing does (`applyRenownDelta`
delegates, passing the outcome text as `reason` and `source: "carousing"`, with
`chat: false`). Where that is not possible — a one-off migration, or a caller that
cannot await — describe the write in the update options instead:

```js
await actor.update({ "system.renown": next }, {
  "shadowdark-enhancer": { renown: { reason: "A nobleman overheard your joke", source: "carousing" } },
});
// A data move rather than a change in anybody's fame:
await actor.update({ "system.renown": legacy }, {
  "shadowdark-enhancer": { renown: { silent: true } },
});
```

`silent` suppresses the row and the recap write while still advancing the cache, so
the next real change is measured from the migrated value. **A hint is honoured only
on a GM-initiated update** — options travel with the update from whoever made it
and a player owns their own character, so an untrusted `silent` could otherwise
hide a self-edit. A non-GM's write is always recorded plainly as `external`. An
unrecognised `source` renders as its own slug via `sourceLabel`, so a module's own
provenance is never swallowed.

Every change — a GM award, a starting seed, a level-up, a downtime rumour — is
recorded on the character (see the log above), logged to the Session Recap (its
**XP & Renown** tab, and a `## Renown` section in the Discord export) and posts a
chat card, unless the caller passes `chat: false`. Downtime passes `chat: false`
because its own result card already reports the change, and the automatic starting
seed passes it because a funnel drops several characters in at once.

**Ships no book prose.** The band thresholds, the bonus numbers and the trigger
labels are mechanics. The one-line meanings shown beside each band are the
module's own wording, not the book's.

---

## `pitFighting` — Cursed Scroll 2 bouts

Sets a pit fight up in the book's order and records what came of it. GM-only.

```js
const api = game.shadowdarkEnhancer;

await api.pitFighting.open();          // the bout roller window

// Headless set-up. Rolls Venue (2d6), Stakes (APL + 1d6) and the Twist (2d6),
// picks the encounter table, draws the foe, and reads what it can out of the
// imported tables.
//
// NOTE there is no `fighterIds` here, and that is the whole point of the order:
// the bout is an OFFER, and it exists before anyone agrees to fight it. The
// stakes roll uses the PARTY's average level (`PitFighting.party()`), not the
// volunteers', so nobody needs to be chosen yet. Fighters accept afterwards, in
// the window; `awardFame` is where ids are finally named.
const s = await api.pitFighting.setUpBout({
  danger: null,        // null takes the level the stakes suggest
  group: false,        // solo or group bout — picks the encounter table
  // Every roll can be supplied instead, which is how "or choose" is served by
  // the same code path. Omit one and it is rolled.
  venueTotal: null,    // 2d6
  stakesTotal: null,   // APL + 1d6
  twistTotal: null,    // 2d6
  twistSub: null,      // the extra die a twist may call for
});
// → { bout, aplDetail, twistSub, venueText, twistText, foeText, foes, missing }

// Award the fame. One Renown.award per fighter, so each is logged and announced
// by that single write path.
await api.pitFighting.awardFame({ fighterIds: [...], delta: 1, reason: "Won a bout" });
```

`bout` carries the mechanics: `venue.total`/`venue.row`, `stakes`
(`total`, `key`, `label`, `table`, `raised`, `rolledKey`), `danger`
(`key`, `label`, `suggested`, `overridden`), `twist`
(`total`, `key`, `effect`, `subRoll`) and `encounterTable`.

Four things worth knowing before you build on it:

- **The danger level is a suggestion, never a ruling.** The book hands the GM the
  stakes *and* the venue and then says the GM decides. Only the stakes half can be
  derived — a venue's riskiness is a judgement about a described place, and no risk
  rating is printed to read it off. `danger.suggested` is what the module proposed;
  `danger.overridden` says whether you went elsewhere. Changing it changes
  `encounterTable`, so the foe is redrawn from the table that now applies.
- **A twist that raises the stakes moves the prize table, not the danger.** The GM
  set the danger and the fighters accepted on that basis before the twist was
  revealed. `stakes.raised` flags it and `stakes.rolledKey` keeps the original.
- **The twist is secret.** It is rolled during set-up and nothing about it reaches
  chat until the GM presses Reveal, which is when the book has it come out.
- **No renown value for a bout exists in print.** The default is a flat point for a
  win and nothing for a loss, for the GM to edit. Deliberately not scaled by
  stakes: a ladder would read as a rule, and there isn't one.

**Ships no book prose.** Venue descriptions, twist details, what each tier is
fought for and the foes themselves all come from RollTables you import from your
own copy of CS2. A table that isn't there is **named** in the window with a link to
the importer — the roller never substitutes text of its own. `missing` is that
list, so a headless caller sees the same gaps the window shows.

---

## `training` — the Western Reaches regional trainers

The GM Guide prints 21 trainers across its regions. A trainer spread is four
TASKS and four BENEFITS, joined by one line of rule: complete a task and the
trainer teaches you a technique, **once each**. So the gate is an adventure,
not a check — there is no DC here and no cost — and a single trainer is worth
four visits rather than one.

```js
const api = game.shadowdarkEnhancer;

await api.training.open();                  // the trainer window
await api.training.open({ actor });         // …on a particular character
await api.training.open({ actor, trainer: "gladiator" });   // …and trainer (1.6.0)

// Headless grant: teaches one d4 face. `choice` names a branch for the four
// either/or benefits ("+2 CHA or +4 renown"); omit it elsewhere.
const r = await api.training.grant(actor, "gladiator", 2);
// → { ok: true, item, notes: [] }
const c = await api.training.grant(actor, "swashbuckler", 4, "renown");

// Which faces this trainer has already taught this character.
await api.training.taught(actor, "gladiator");   // → [2]
```

**Every benefit lands on the character**, mechanical or not. A benefit this
module can compute grants a Talent carrying Active Effect changes; one it
cannot grants a Talent carrying the trainer's name, the book's line and a
plain sentence saying what the table still does by hand. Of the 84 benefits,
**27 compute something today and 57 are recorded as prose** — 16 carry effect
changes, 10 run a one-time write, 4 offer an either/or.

Roughly half the prose is automatable and simply is not automated yet: the
ones needing a pick (which weapon, which spell, which mount) and the ones
whose mechanic lives in another feature of this module (luck tokens, spell
mishaps, downtime checks, party XP, the renown floor). Those carry a `todo`
naming exactly what is missing. The rest are prose for good reason — a
trap-only advantage has no honest key, because the only core one covers every
DEX check in the game.

`grant` fails with `AlreadyTaught` when that face is already on the sheet,
`ChoiceRequired` when an either/or benefit was given no branch, and
`UnknownBenefit` for a trainer key or face that does not exist. "Once each" is
read off the character's own Talents rather than a counter, so **deleting the
Talent correctly frees the benefit to be learned again** and nothing can drift
out of step with what the sheet shows.

**Ships no book prose.** The wording of a benefit comes from the
`<Topic> Training Benefits` RollTable you import from your own copy of the GM
Guide, joined by table name and d4 face. A table that isn't there is **named**
in the window, which then falls back to this module's own compressed label —
it never substitutes a sentence of its own and presents it as the book's.

---

## `hexMaps` — hex map tagging and the Extras dataset

Added in 1.5.0. Nothing from a published map ships with the module; every call
works on the GM's own scene image and book text.

| Call | Who | What |
|---|---|---|
| `hexMaps.numberAt({ i, j }, scene?)` | any | Since 1.26.0. The published hex number of the cell at Foundry offset `{ i, j }` on a scene the Hex Tagger has numbered: a plain integer, column then row (`1403` is column 14, row 03), never a column and row pair. `null` in the frame around the map, past its size, on a scene with no numbering, or on a grid that is not flat-top hex columns. `scene` is a Scene or its id; the viewed scene when left out. Synchronous and cheap, so an overlay can ask for every cell. Shadowdark Extras' Map Coordinates can read it once the Extras version with that integration is installed, so the overlay and the tagger agree; an Enhancer update alone does not change the overlay. |
| `hexMaps.hasNumbering(scene?)` | any | Since 1.26.0. Whether the scene carries a numbering at all, which is what tells `numberAt`'s `null` for "off the map" from "never numbered". |
| `hexMaps.fillKeyedGround(scene, { dryRun? })` | GM | Since 1.31.0. Puts one plain terrain Tile under each keyed hex of a painted map that has none, wearing the picture its nearest same-terrain neighbour wears, so a baked map has no hole where a hidden location stands. Creates only; each Tile carries a `keyedGround` flag. `dryRun` plans and writes nothing. The ground under a keyed hex is its row in the scene's own book only (never merged across books, which all number their hexes from 0001); a scene no print claims, or whose book has no crawl imported, infers it from the majority terrain of the hex's neighbours. A Tile already laid by an earlier fill is never changed: to correct one, run `removeKeyedGround` and fill again. Returns `{ keyed, planned, skipped, byTerrain, unfilled, book, created? }`; `book` is the book folder the ground was read from, `null` when none. |
| `hexMaps.removeKeyedGround(scene)` | GM | Since 1.31.0. Deletes exactly the Tiles `fillKeyedGround` made on the scene, found by that flag. Returns `{ removed }`. |
| `hexMaps.openTagger({ legend, review })` | GM | Open the Hex Tagger on the active hex scene (see the wiki page *Hex Maps*). `legend: true` reads the map and opens the Legend at once; `review: true` reads it and shows the most-likely-wrong sheet. Both default to false. Lazy. |
| `hexMaps.buildDataset({ name, source, drafts, summaryRows, tags, gridHint })` | any | Pure builder for the Shadowdark Extras hexcrawl dataset. `tags` is `{ [num]: { terrain, features } }`, where `features` lists `river`, `path` and `coast` (`overlays`, the old name, is still read). Each hex's river, path and coast come out as entries in its Extras `features` list. |
| `hexMaps.buildKeyIndex(src)` | GM | Builds or refreshes the master Key Locations journal of an already-imported book (`"GMWR"`, `"CS1"`…) from the region entries filed in the Journals pack: a page per region, a row per keyed hex with a go-to link. Reads no PDF and changes no write-up page. Resolves `{ uuid, regions, rows }`, `uuid: null` when the book has no regions filed. |
| `hexMaps.regions()` | any | Every numbered hex's region on the active scene, as a `Map` of hex number to region name: the scan's enclosures named from the keyed rows of the scene's own book. Empty for a scene no print claims (no `hexMapId`, no tagged Western Reaches bounds) and for a book whose key locations are not imported. |
| `hexMaps.regionSeeds({ scene }?)` | any | The keyed hexes every region answer is made from, `[{ num, region }]`, loaded once. Scoped to the rows of the book `scene` (default: the active scene) was made from, never merged across books, which all number their hexes from 0001; `[]` for a scene no print claims. `regionOf(num, { seeds })` takes them for many hexes at once. |
| `hexMaps.goto(num, src?)` | any | Pans the viewed scene to a published hex number, as a hex link in the master journal does; falls back to that number's map pin on any scene. `src` skips a scene that belongs to a different book. Resolves whether the view moved. |
| `hexMaps.compare(csvText, { sources })` | GM + `hexMapsDevTools` | Score the active scene's tags against a truth CSV (`hex_id` plus `tags` or `terrain_tags`); returns terrain accuracy and river/path precision and recall. Dev check, ships no data. |
| `hexMaps.importDetails(entriesOrDataset, sceneId?, { regionScene?, repaint? })` | GM | Write hex details onto a scene Extras already built (default: the active scene) through its `hex.upsertHexRecords`, then repaint the tiles unless `repaint: false`. Given crawl entries (one, a list, or `[]` for zones alone), every hex the print's region scan covers also gets `zone` and `zoneColor`; `regionScene` names the scanned print scene, needed when the world has more than one, and is used as given. The names are the scan's book's: when the target scene itself resolves a print of a different book than the scan it borrowed (no `regionScene`), no zones are written and the result carries `zonesSkipped: { target, scan }` (the two book folders). A target that resolves no print takes the scan's names. |
| `hexMaps.handoff(entryOrDataset)` | GM | Hand a dataset (or a filed crawl JournalEntry, converted first) to Extras' `hex.buildHexcrawl` when it exists, else download it as JSON. Returns `{ via: "extras" \| "download" \| "none", ... }`. |

The dataset carries published hex numbers only (`num`, column-major: 1403 is
column 14, row 03); never a column and row pair.

---

## `statDamage` — tracked ability damage

Added in 1.6.0. Stat damage has no setting and no control: a character who has
never taken any carries nothing. When it happens it is one Active Effect per
damaged ability, shown in the sheet's Effects tab, and it is gone when healed.

| Call | What |
|---|---|
| `statDamage.apply(actor, ability, amount)` | Add `amount` points to one ability (`"str"` … `"cha"`, any case, or the full name). Characters and `shadowdark-enhancer.mount` actors only. Resolves to that ability's new total, or `null` for an unrelated NPC/warband, unknown ability, or amount below 1. |
| `statDamage.heal(actor)` | Clear all of it: a normal rest. `heal(actor, { all: true })` is the same. |
| `statDamage.heal(actor, { perAbility: n })` | Take `n` off each damaged ability: the Camping rest under Grinder Mode passes 1. Resolves to what is left, as `of` reads it. |
| `statDamage.of(actor)` | `{ str, dex, con, int, wis, cha }`, the points of damage on each, zero when clean. Several effects on one ability are summed. |

`apply` and `heal` write Active Effects, so the caller needs owner permission
on the actor: the GM, or the character's own player.

Mounts instead persist `{base, damage}` in `flags.shadowdark-enhancer.mountScores`
through the safe flag helper. Six base scores initialize once from printed NPC
modifiers (`10 + 2 * modifier`); users may edit them on the mount sheet. Native
checks and mount helpers use `floor((effectiveScore - 10) / 2)` without PC caps.
Damage never modifies the stored NPC modifier or the base score; death is at
full CON zero. `of`/`heal` read/update the mount damage flag, not PC effects.
Daily camp nutrition includes listed mounts,
uses their own food then the Party's rations,
and saves once-per-Actor/day food and damage progress. Mounts take no camp task.

**The character effect is a contract.** Anything that creates character stat damage without calling
`apply` (Shadowdark Extras' Effects library) must use exactly this shape, and
`of`, `heal` and the CON check then treat it like any other:

```js
{
  name: "STR damage",
  changes: [{ key: "system.abilities.str.value", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: "-1" }],
  flags: { "shadowdark-enhancer": { statDamage: { ability: "str" } } },
}
```

The system's ability modifier is computed from `value`, so the modifier drops
with the score. `apply` and `heal` replace an ability's effects with one effect
holding the new total, so two library drops become one line the next time that
ability changes.

**CON 0 is death.** When a stat-damage effect takes a character's CON to 0 or
below, the active GM's client marks them dead the way dying does (the `dead`
status, defeated in any combat they are in, and any dying state cleared). A
character carrying the `noDeathAtZeroCon` dying modifier (River of Death, or
the Ancient Ritual training) survives it; see `dying` below.

**Monster hits use it too.** A monster attack card that hits a character is
read for riders like `1 STR damage` or `DC 12 CON or 1d4 STR damage`; a saved
rider asks the character's player to roll through the user query
`shadowdark-enhancer.statDamageSave` (GM sender only, answered by the owner's
client), and the GM's client rolls it when no player answers.

---

## `quests` — the Quest Log

Added in 1.7.0. One place for "what are we doing", whether it came from a
rumor, a trouble, a trainer or the GM. Each quest is a **world JournalEntry**
in a *Quests* folder of the Journal sidebar, with a player page and a GM notes
page, so it reads fine without the window. Its state is one flag on the entry,
`flags["shadowdark-enhancer"].quest`; identity is that flag, never the name.

Players can ask to take on an Available quest from the Quest Log's **Accept quest** link; the request goes to the active GM over the module's relay and the GM approves it. No API call is added.

```js
const api = game.shadowdarkEnhancer;

await api.quests.open();                          // the Quest Log window (Alt+Q)

api.quests.list({ status: "active" });            // what this user may see
api.quests.list({ party: partyActor });           // assigned to that party
api.quests.list({ character: actor });            // personal to that character
api.quests.get(id);                               // one, or null

// GM only.
const q = await api.quests.create({
  name: "The drowned bell",
  status: "available",                            // default "hidden"
  source: { kind: "rumor", uuid: rumorEntry.uuid },
  description: "The fishers of Low Town hear a bell under the water.",
  objectives: ["Find the bell", "Silence it"],
  rewards: { xp: 3, coins: { gp: 5 }, renown: 1, items: [{ uuid: item.uuid, name: item.name }] },
  characters: [actor],                            // Actor, uuid or id
  party: partyActor,                              // native Party or optional legacy Extras party
  hex: 353,                                       // pin to jump to, or omit
});
await api.quests.setStatus(q.id, "completed");    // asks the GM to confirm the payout
```

| Call | Who | What |
|---|---|---|
| `quests.open()` | anyone | Open the Quest Log. Players get it read-only. |
| `quests.list({ status, party, character, sourceKind, sourceUuid })` | anyone | Quests this user may see, newest first. Every filter is optional. `status` is one status or an array. `party` and `character` take an Actor, a UUID or a world actor id. |
| `quests.get(idOrUuid)` | anyone | One quest, or `null` when it does not exist or this user may not see it. |
| `quests.create(data)` | GM | Make a quest and return it. Every field is optional; a bare call makes a Hidden *New quest* from the GM. |
| `quests.setStatus(idOrUuid, status)` | GM | Move a quest. Returns it, or `null` when refused or cancelled. Going from Available or Active to Completed or Failed also posts one public chat line, flagged `flags["shadowdark-enhancer"].questLine = { questUuid, status }`. |

**The shape** every read returns:

```js
{
  id, uuid, name,
  status,        // "hidden" | "available" | "active" | "completed" | "failed"
  source: { kind, uuid },   // kind: "gm" | "rumor" | "trouble" | "trainer"; a trainer
                            // task also carries { trainer, task } (key and task index)
  party,         // party actor UUID or null
  characters,    // actor UUIDs; non-empty means the quest is personal to them
  objectives: [{ id, text, done, parent, secret }],  // since 1.32.0: parent is a top-level
                 // step's id or null (one level only); secret hides the step from players
  reveal,        // since 1.32.0: "all" | "next" (players see the done steps and the first undone one)
  giver,         // since 1.32.0: { uuid, name, img } snapshot of the NPC who gave it, or null; players see it
  startsAt,      // since 1.32.0: worldTime of the first second of the day a Hidden quest appears, or null; GM only, a player's list/get never carries it
  deadline,      // since 1.32.0: worldTime of the first second of the last day to finish it, or null; players see it
  autoFail,      // since 1.32.0: true fails the quest once the deadline's day is over; false without a deadline, and off again once it has fired
  description,   // the GM's player-facing text
  rewards: { xp, coins: { gp, sp, cp }, renown, items: [{ uuid, name, img }], training,
                 //   notes: string[] since 1.32.0, up to 10 lines of 200 characters the log does not pay
                 //   (shown to players, ignored by the payout) },
  payout,        // absent, or saved plan, per-effect done and optional report progress
  hex,           // published hex number or null
  paid,          // true once the rewards were handed out
  created,       // the entry's creation time, ms
}
```

**Steps for players (since `1.32.0`).** `list`/`get` give a non-GM the player view of
a quest: secret steps are gone, and so are the sub-steps of a secret step. On a
`reveal: "next"` quest the list holds the done top-level steps and the first
undone one (with its non-secret sub-steps). The GM gets every step. Like a
Hidden quest, a secret step is hidden at the table, not locked: the world's
journal data still reaches every client.

**What players see.** A Hidden quest is the GM's alone: its entry's default
ownership is None, and `list`/`get` leave it out for a player whatever its
ownership says. Any other status sets the default ownership to Observer:
players read the entry, never edit it. The GM notes page is None for players
at every status.

**Sources.** `source.kind` says where a quest came from and `source.uuid`
points back at it, so a rumor ledger or a trouble tracker can create its
quest with `create({ source: { kind: "rumor", uuid } })` and find it again with
`list({ sourceUuid })`. Nothing here acts on a source when its quest ends;
the source listens to `questsChanged` and reads the status.

**Parties** use the native Party registry and explicit UUID roster without
Extras. Optional legacy Extras readers remain supported. `list({ party })`
matches quests assigned to that Party only; personal quests of its members
come from `list({ character })` for each member. A quest can carry both, so
deduplicate by `id`.

**Completing a quest pays its rewards once.** Moving a quest into Completed
with rewards not yet paid opens a confirmation listing them, where the GM
picks who gets the XP, coins and renown (each in full), who gets each item, and
whether to open Regional Training for the benefit roll. XP goes through
`partyXp.award`, renown through `renown.award` (source `quest`), and items
are copied onto the chosen character. Cancelling leaves the quest where it
was. Empty recipient selection is refused. The confirmed plan is saved before
effects; per-recipient XP/coins/renown receipts and exact item markers protect
reloads and partial failures. `paid` becomes true only after all intended
effects succeed. Calling `setStatus(id, "completed")` again resumes a pending
plan without a new confirmation and skips completed effects. Editing rewards
does not change an interrupted plan. Failed XP/renown cards remain in optional
`payout.reports`, separate from `paid`; the same retry recovers missing cards
from saved award totals without repeating effects or successful reports.
Legacy `paid: true` quests without reports remain untouched, without historical
back-pay or invented reports.

**Jump to pin** (the window's button) goes to a Note placed for the quest
itself (its journal entry dragged onto a scene), else to the Hex Tagger's pin
for `hex`.

The hook `shadowdark-enhancer.questsChanged` fires on every client, once per
burst of writes, after any quest is created, changed or deleted.

## `rumors` — the rumor generator and the Rumors Heard ledger

Added in 1.24.0 (#190). The table-facing description is the wiki page
*Rumors*.

```js
const api = game.shadowdarkEnhancer;

await api.rumors.give({ count: 3 });                       // GM: the party's region, the characters present
await api.rumors.give({ count: 2, region: "Sablewood", heardBy: ["Aria", "Bram"] });
await api.rumors.give({ count: 1, region: null });         // Rumors in the Reaches only
await api.rumors.tell({ text: "The old mill is haunted.", region: "Sablewood" });  // GM: one the GM wrote
await api.rumors.pick({ results: [resultUuid], announce: false });               // GM: rows chosen, no chat card
api.rumors.heard();                                        // everything heard, newest first
api.rumors.heard({ region: "Sablewood" });                 // one region's; null: the general page's
```

- `give({ count, region, heardBy })` is the GM's; a player gets a warning and
  `null`. It resolves to the rumors given, in `heard()`'s shape, or `[]` when
  none were left (with a warning), or `null` when a rumor table's compendium
  is locked.
  - `count`: 1 to 20 (default 1).
  - `region`: left out, the party's (the travel hex's while travelling, else
    the party token's hex on a scanned map, else the last travel hex); a name
    as the rumor tables spell it (case and a leading "The" don't matter);
    `null`, the general table only.
  - `heardBy`: character names; left out, the players' online characters,
    else the player characters on the active scene, else every one. An empty
    list is kept.
  - Troubles the party hasn't heard of (`troubles.undiscovered()`) come first
    and are marked heard; then rows of the region's table and Rumors in the
    Reaches in turn.
  - A row given is marked `drawn` on its table, which the generator skips.
    Core Foundry marks nothing drawn on a compendium table; a GM's own draw of
    a rumor table in the module's pack is marked too.
  - `announce` (1.37.0): `false` records the rumors without the chat card.
- `tell({ text, region, heardBy, announce })` (1.37.0) is the GM's: one rumor
  on no table. `region`, `heardBy` and `announce` as `give`'s, except that any
  region name is taken, with or without a rumor table (spelled as its table
  spells it when it has one); a blank one, or the General page's own name, is
  the General page. It resolves to `[rumor]` in `heard()`'s shape, or `null`
  (with a warning) for empty text. It touches no trouble and no table.
- `pick({ results, heardBy, announce })` (1.37.0) is the GM's: the rows named
  by their TableResult UUIDs, given as a draw gives them and marked `drawn`.
  The rumor's region is its table's. A row already given, or not on the table
  `give` draws from for that region (the module pack's before a world copy of
  the same name), is skipped with a warning. Resolves like `give`: the rumors
  given, `[]` when none could be, `null` when a table's compendium is locked.
  No trouble is given. A rumor whose table refuses the `drawn` write is
  flagged `source.unmarked` on the ledger and still counts as given; `give` and
  `pick` warn and finish recording.
- `heard({ region })` is anyone's and never throws: `[]` without a ledger. It
  returns, synchronously (awaiting it is harmless),

```js
[{ text, region, heardAt: { world, real }, heardBy }]
// text: plain text; region: null for the general table's
// heardAt.world: the worldTime (a number, or null); heardAt.real: ms since the epoch
// heardBy: character names
```

- The ledger is a world JournalEntry found by its `rumorLedger` flag
  (default ownership Observer). Each page holds its rumors in
  `flags["shadowdark-enhancer"].rumorPage = { region, rumors }` and its text is
  written from that flag.
- A rumor's quest has `source: { kind: "rumor", uuid }` (its ledger
  page); a trouble's goes through `troubles.promote`. With the world setting
  `draftRumorQuests` on (the default), `give` also makes a **Hidden** quest for
  each rumor it gives, so `quests.list({ status: "hidden", sourceKind: "rumor" })`
  returns them for the GM. The ledger button promotes to Available instead.

## `troubles` — the Trouble tracker

Added in 1.23.0 (#193). The GM Guide's weekly trouble check and its countdown
on the world clock; the table-facing description is the wiki page *Trouble
Tracker*. Every call is the GM's; a player gets `null` or `[]`.

```js
const api = game.shadowdarkEnhancer;

await api.troubles.check();                                   // one weekly check
await api.troubles.stir({ region: "Lowland Moor", kind: "city" }); // force one; the kind rerolls if the region has none
await api.troubles.list();                                    // every trouble, newest first
await api.troubles.undiscovered();                            // not yet heard of, oldest first
await api.troubles.discover(id, true);                        // mark heard (false: not heard)
await api.troubles.promote(id);                               // an Available quest for it, or its quest
```

- `check({ at })` rolls a d6 against the chance (1-in-6, plus one per quiet
  week, stored in the `troubleQuietWeeks` world setting) and resolves
  `{ roll, chance, stirs, trouble }`. The tracker runs it by itself on every
  week start (weekday 0 at 00:00) a `timeAdvanced` jump crosses, with `at` set
  to that week start, once each: the last one checked is kept in
  `troubleLastWeek`, so a clock set back and moved on again doesn't check a
  week twice. One jump checks at most its last 4 week starts, and only in a
  world that has the four tables and the key locations. A hit that can't be
  placed keeps the quiet weeks.
- `stir({ region, kind, at })` rolls where, what and how soon, and returns
  the trouble. `region` is a region name as the Region table prints it or as
  the key locations record it; `kind` is `village`, `town`, `city` or
  `city_state` (or the table's own words). Null, with a warning, when one of
  the four tables or the key locations isn't imported.
- A trouble reads as:

```js
{
  id, uuid, name,                      // its page in the "Troubles in the Reaches" entry
  region, settlement: { name, num, kind, uuid },   // uuid: the key-location page
  type, detail, urgency,               // urgency: the stage the Urgency roll gave
  rolled: { weeks, days, hours },      // each stage's distance roll
  stirredAt, daysAt, hoursAt, arriveAt, // worldTimes each stage begins
  stage,                               // "weeks" | "days" | "hours" | "happened"
  symptoms: { weeks, days, hours, happened },
  discovered, resolved, questUuid,
}
```

- The state is the page's `flags["shadowdark-enhancer"].trouble`; the entry is
  found by its `troubleLog` flag, never its name. Every write runs through one
  queue on the calling GM's client.
- A promoted trouble's quest has `source: { kind: "trouble", uuid }` (the
  page). When it moves to Completed, the trouble is resolved.

## `dying` — death timers and stabilizing

Added in 1.8.0. The core dying rule (p.89) with Deadly and Fatality (p.111);
the table-facing description is the wiki page *Dying and Death Timers*.

```js
const d = game.shadowdarkEnhancer.dying;

d.isDying(actor);                  // → true while dying (not stable, not dead)
d.timer(actor);                    // → rounds left; null until its first turn rolls it, or when not dying
d.state(actor);                    // → { timer, stable, conscious, tick } or null

await d.stabilize(actor, { by: helper }); // helper's INT check on THIS client; → did it succeed
await d.stabilize(actor);                 // GM: no roll (a potion, an automatic success)
await d.rise(actor);                      // GM: up at 1 HP, everything cleared
await d.adjust(actor, +1);                // GM: rounds added (or removed), never below 1; nothing before the timer is rolled
await d.setConscious(actor, true);        // GM: acting while dying; the timer still runs

d.STATUS;                          // "sde-dying", the status this module registers
d.KEYS.timerDie;                   // "flags.shadowdark-enhancer.dyingTimerDie", …
```

| Call | Who | Notes |
|---|---|---|
| `isDying`, `timer`, `state` | anyone | Read the actor's `flags["shadowdark-enhancer"].dying`. The hidden timer hides the count in the UI only. |
| `stabilize(actor, { by })` | owner of `by`, or GM | Runs the system's `rollStatCheck("int")` for `by`. The DC comes from the active GM (query `shadowdark-enhancer.dying`): 15, 18 under Deadly or near a `stabilizeDCNear` creature, and `by`'s own `stabilizeDC` beats both. `by`'s token must be adjacent to the dying character's (close range, about 5 feet; a larger token counts from its edge) when both have a token on the scene; otherwise it warns and resolves `false` without rolling. The check's roll config carries `flags.shadowdark.rollConfig["shadowdark-enhancer"].stabilizeTarget`, so a Luck reroll of the card carries it too. The active GM reads every such card as it lands and stabilizes only when the card's author is a GM or owns `by`, `by` is within close range, and the roll's total meets the DC it works out itself. Resolves to whether this roll succeeded. |
| `stabilize(actor)` | GM | No roll. |
| `rise`, `adjust`, `setConscious` | GM | Run on the active GM, in the actor's queue with the automatic steps; another GM's call is relayed to it. |

`KEYS` is the modifier vocabulary, set on Active Effects (`override`, except
`timerBonus`, which is `add`): `timerDie`, `timerBonus`, `riseMin`,
`riseMinNear`, `stabilizeDC`, `stabilizeDCNear`, `noDeathAtZeroCon`. Values are
read from the actor's derived flags at the moment they are needed.
`noDeathAtZeroCon` also decides stat damage's death at CON 0 (`statDamage`
above).

Every write runs on the active GM, in one queue per actor: 0 HP in
`updateActor`, the turn start in a wrapped `Combat#_onStartTurn`, stabilize
cards in `createChatMessage`, and crawl rounds from the
`shadowdark-enhancer.crawlRound` hook, relayed there from whichever GM advanced
the round. The owning player's client only rolls the natural die; the GM adds
the modifiers. None of it runs while Shadowdark Crawl Helper is active.

---

## `holidays` — when a holiday falls, and what it does to carousing

Added in 1.9.0. Holidays today are the four City of Masks holidays from Cursed
Scroll 6 (pp. 46–47). Shadowdark Extras' carousing window reads them
(shadowdark-extras#151). The shape is generic, so another book's holidays can
join later.

```js
const api = game.shadowdarkEnhancer;

await api.holidays.list();                          // every imported holiday
await api.holidays.today({ place: "City of Masks" }); // falling today, there
await api.holidays.today({ place: "settlement-1334" }); // Extras' feature id works too
```

Both calls are **async**. A holiday is listed only once the GM has imported
its page: Importer Hub → Tools → **Chapter to journal** → preset *Cursed
Scroll 6: the City of Masks holidays*. Before that, both return `[]`.

`place` takes a settlement name (case, a leading "The" and a footnote `*` are
ignored), a hex number (`1334`, `"1334"` or `"01334"`, compared as numbers), or
Extras' settlement feature id (`"settlement-1334"`). With no `place`, `today()`
returns every holiday falling today, wherever it is. Each call returns fresh
copies, so a caller may change what it gets back.

Each holiday:

```js
{
  key: "maytide", name: "Maytide", source: "CS6", page: 46,
  pageKey: "maytide",                 // the imported journal page's key
  pageUuid: "Compendium.…JournalEntryPage.…", // that page, for its text
  place: { name: "City of Masks", hex: "1334" },
  when: { anchor: "springCrossQuarter" },
  carousing: {
    eventBonus: 1,            // added to carousing event rolls
    benefitBonus: 15,         // added to benefit rolls (d100)
    // also, where they apply: extraBenefit, extraMishap (booleans),
    // benefitAdvantage (boolean), chances: [{ key, oneIn: 20, label }]
  },
  garb: [                     // questions for the table; "yes" applies `modifier`
    { key: "maytideNoFloral", modifier: -1, label: "…" },
    { key: "maytideGems", modifier: 1, label: "…" },
    { key: "maytideDarkTones", modifier: -1, label: "…" },
  ],
}
```

Garb questions (the Duke's Ball's 500 gp costume, the red at the Duke's Ball)
are delivered for API callers but native carousing no longer asks them, so
they gate nothing there. Labels
come back already localised. Mechanics only: the book's wording is the
imported page, at `pageUuid`.

### When a holiday falls

`when.anchor` is one of `springEquinox`, `springCrossQuarter`,
`summerSolstice`, `autumnEquinox`, `winterSolstice` or `lastFullMoonOfYear`.
Today's date comes from the core calendar (`game.time.components`) as
`{ year, month (1–12), day (1–31), dayOfYear (1-based) }`.

- **Solar anchors** follow the calendar's own sun table where it reaches (the
  years 1200 to 1500, a Julian calendar, so the dates drift: the Duke's Ball
  is 13 June in 1348). Past it they are the usual dates: March 20, June 21,
  September 22 and December 21. The cross-quarter, Maytide, stays on the
  traditional May 1, not the astronomical midpoint of about May 5. A world on a
  calendar without that table gets the same month and day numbers in its own
  months.
- **Lastmoon** falls on the day of the year's last full moon, which is
  `time.anchor("lastFullMoon")` (since 1.12.0). Before that it never fell.

---

## `rules` — Western Reaches rules data

Added in 1.10.0. The tables the Western Reaches books consult rather than roll:
terrain costs, hexes per day, hex visibility, climate, and the carousing and
warband-recruiting limits of a settlement. Overland travel, carousing and hex
visibility read them from here.

**Nothing from the books ships.** Every table starts empty. The GM fills it in
**Configure Settings → Shadowdark Enhancer → Rules data**, with **Import from
GM Guide** (reads the GM's own linked PDFs) or by hand. The data is the
`rulesData` world setting. Every call is synchronous, reads the setting each
time (so an edit is seen at once) and works for players too.

A map besides the Western Reaches can have a ruleset of its own (the `rulesSets`
world setting; a scene names its ruleset in its `rulesSet` flag). Every call
answers for the scene the party is travelling on, or the scene being viewed when
there is no trip, and reads the default ruleset for a scene that names none, so
a world with no other rulesets behaves exactly as before.

| Call | Returns |
|---|---|
| `rules.terrainCost(terrain, { boat, sailing, weather, harsh })` | Hexes of movement to enter a terrain. `Infinity` when impassable, `null` for a terrain it has no value for. |
| `rules.hexesPerDay(method)` | Hexes a day for `"walking"`, `"mounted"` or `"sailing"`, or `null`. |
| `rules.visibility()` | `{ darkness, stormy, excellent, slight, high, elevation }`: the hex visibility modifiers (numbers or `null`), and `elevation`, `{ terrain: "slight" \| "high" }` for every terrain that has one. |
| `rules.climate(region, season)` | `{ region, season, label, harsh }` or `null`. `harsh` is `"always"`, `"storm"` (harsh in stormy weather only) or `""`. |
| `rules.carousingLimit(kind)` | The largest carousing event, in gp, a settlement can host. `Infinity` for no limit; `null` while the table is not filled in, and for a kind the table does not have. |
| `rules.recruitingLimit(kind)` | The highest warband level a settlement can supply, with the same `Infinity` and `null`. |

- **Terrain** words are the Hex Tagger's (`scripts/importer/hex/hex-summary.mjs`
  `TERRAIN_TAGS`): `forest`, `salt_flat`, `arctic_sea` and so on. A printed
  spelling (`"Salt Flat"`) works too.
- **`terrainCost` options.** `boat: true` uses the terrain's cost with a boat
  where it has one, and its cost on foot where it has none. `sailing: true`
  (1.38.0) is a ship under way: the With boat cost, and `Infinity` for a
  terrain with none, since a ship can't sail onto land. `weather: "stormy"` (or the table's own wording,
  `"Stormy weather"`, in any case) makes normal terrain cost what difficult
  terrain does, and with `harsh: true` (a harsh climate, from `climate()`)
  makes every terrain impassable for the day. A terrain with a type and no
  cost of its own costs what its type does.
- **Limits: "not set up" is not "no limit".** `carousingLimit` and
  `recruitingLimit` return `null` while every settlement in that table is empty
  (never imported or typed in), so a caller with a fallback of its own uses it.
  Once any settlement has a number, an empty one is the book's "no limit" and
  returns `Infinity`.
- **Elevation.** Mountain counts as high elevation until the GM changes it, and
  no terrain counts as slight. Both are editable in the window.
- **`region`** is matched any way the book spells it, with or without the
  article: `"Bastion Mtns"` and `"Bastion Mountains"`; `"Gloaming, The"`,
  `"The Gloaming"` and `"Gloaming"`.
- **`season`** is `"spring"`, `"summer"`, `"fall"` (or `"autumn"`) or
  `"winter"`. Spring and fall share one column, as the book prints them.
- **`kind`** is a settlement kind as the hex data names it: `"village"`,
  `"town"`, `"city"`, `"city_state"` (`"City-State"` works too).

```js
const rules = game.shadowdarkEnhancer.rules;
const today = rules.climate("Djurum Desert", "summer");            // null until filled in
const harsh = today?.harsh === "always" || (today?.harsh === "storm" && stormy);
const cost = rules.terrainCost("forest", { weather: stormy ? "stormy" : "", harsh });
```

---

## `time` — season, day and night, sun, moon and anchors

Added in 1.12.0. Readings on Foundry's world clock (`game.time`), which stays
the one clock, and there is no calendar window. Every reading is synchronous
and works for players too. `t` is a worldTime in seconds and defaults to now.
The one call that sets the time is
[`advanceOffDuty`](#timeadvanceoffdutyseconds--reason-), added in 1.13.0.

```js
const time = game.shadowdarkEnhancer.time;
time.now();              // { worldTime, components, label: "Monday, 21 June 1300, 14:30" }
time.season();           // { key: "summer", index: 1, name: "Summer" }
time.isNight();          // true before sunrise and from sunset on
time.isNight(undefined, { region: "Isles of Andrik" });   // 1.19.0: that region's own skies
time.sun();              // { sunrise: 4.5, sunset: 19.5 }, hours with their fraction
time.moonPhase();        // { index: 0, key: "new", fraction: 0.01, illumination: 0.0 }
time.anchor("summerSolstice");       // worldTime of 21 June 00:00, this year
time.anchor("lastFullMoon", 1300);   // the day of that year's last full moon
time.format(t);          // the date string alone
```

| Call | Returns |
|---|---|
| `now()` | `{ worldTime, components, label }`: the clock, core's components, and `format()` of it. |
| `season(t?)` | `{ key, index, name }`. `key` is `spring`, `summer`, `autumn` or `winter`, by where the season's middle falls in the year (December to February is `winter`, and so on), so core's *Fall* is `autumn` whatever it is called; `index` and `name` (localised) are the calendar's. |
| `isNight(t?, { region }?)` | Before sunrise, or from sunset on. Since 1.19.0 a `region` applies the Isles of Andrik's skies: never night under the Midnight Sun (spring and summer), always night in the Long Dark (winter). `overland.state().isNight` passes the party's region. |
| `sun(t?)` | `{ sunrise, sunset }` on that day, in hours (`4.5` is 04:30). |
| `moonPhase(t?)` | `{ index, key, fraction, illumination }`. `index` 0–7 with `key` `new`, `waxingCrescent`, `firstQuarter`, `waxingGibbous`, `full`, `waningGibbous`, `lastQuarter`, `waningCrescent`; `fraction` 0–1 through the month; `illumination` 0–1. |
| `anchor(name, year?)` | The worldTime of the 00:00 the anchor falls on. `null` for an unknown name, and for `lastFullMoon` in a year too short to hold a full moon (never on a 365-day year). `year` is core's count (`game.time.components.year`), this year by default. |
| `format(t?)` | The date and time the way the Overland bar shows it, with the calendar's own weekday and month names. |

- **Seasons** are core's: the calendar's own seasons, which on the Gregorian
  calendar go by month (spring is March to May), so a season changes on the 1st.
  A season the calendar gives neither months nor days is keyed by its name
  (`null` if the name says nothing).
- **Anchors:** `springEquinox` (20 March), `summerSolstice` (21 June),
  `autumnEquinox` (22 September), `winterSolstice` (21 December), the
  cross-quarters between them, `springCrossQuarter` (5 May),
  `summerCrossQuarter` (7 August), `autumnCrossQuarter` (6 November) and
  `winterCrossQuarter` (4 February), and `lastFullMoon`. A solar anchor is the
  day the calendar shows with that date. A calendar without twelve months puts
  it at the same fraction of its year. (The `holidays` recipes keep their own
  dates: Maytide stays on the traditional 1 May.)
- **Daylight** follows a cosine between the solstices: 15 hours on 21 June
  (04:30 to 19:30), 9 on 21 December (07:30 to 16:30), about 12 at the
  equinoxes, centred on noon. One latitude for the whole world.
- **The moon** follows the synodic month, 29.530588853 days, from a new moon at
  the `moonEpoch` world setting (a real new moon of 1348 until a GM sets another).
- **Any calendar.** Nothing assumes the Gregorian calendar: weekdays, months,
  seasons and the length of a day come from the world's.

### `shadowdark-enhancer.timeAdvanced`

Fires on the **active GM's client only**, once per world-time change, so a
subscriber that writes is a single writer by construction:

```js
Hooks.on("shadowdark-enhancer.timeAdvanced", ({ from, to, dt, offDuty, crossed }) => {
  // crossed: { days, weeks, seasons: [{ from: "winter", to: "spring", at }], seasonChanges, dawns, dusks }
});
```

`crossed` counts what falls after `from` and up to `to`: midnights (`days`),
week starts (`weeks`; a week starts at weekday 0, 00:00, which is Monday on
core's calendar), season changes (`seasonChanges`), sunrises (`dawns`) and
sunsets (`dusks`). Sunday 23:00 plus ten days is `weeks: 2`.

`seasons` lists the **last** season changes, each with the worldTime it
changed at, and holds at most one per season of the calendar (four on core's
calendar, a year's worth). A GM who first sets the clock from 0 to the year
1300 gets `seasonChanges: 5200` and the four changes of 1299, not 5,200
entries.

A move backwards (`dt` below 0, from `game.time.set` or a negative
`advance`) still fires, and crosses nothing. `offDuty` is the reason given in
`game.time.advance(seconds, { "shadowdark-enhancer": { offDuty: "downtime" } })`,
else `null`. The hook is cheap for any jump, because when the system's
real-time light clock is on it advances the world time on every tick.

### `time.advanceOffDuty(seconds, { reason? })`

Added in 1.13.0. Moves the clock for downtime, carousing or a rest without
burning the torches the party carries. GM only (a player gets a refusal);
async.

```js
await game.shadowdarkEnhancer.time.advanceOffDuty(3 * 86400, { reason: "downtime" });
// { ok: true, worldTime, doused: [{ actorId, itemId }] }
// or { ok: false, error, doused? }: the clock did not move; doused lists what was already put out
```

The Shadowdark system burns every lit light for the whole of a clock move, and
deletes one that reaches 0, so a three-day jump with Foundry's own controls
destroys every torch left lit. This call instead:

1. Runs on the system's **primary GM**, the one whose tab burns lights (the
   user flag `flags.shadowdark.primaryGM`, not Foundry's active GM). From any
   other GM it is handed there as a GM-to-GM query, and that tab refuses it if
   yet another GM holds the flag. With nobody online holding it, the calling
   GM takes the flag first, which is what the system would do on the next
   clock move. **Two GM tabs holding the flag** (each clears only its own when
   it loads) would both burn, each from its own cached list, so the move is
   refused, naming them; reloading all but one fixes it. Since #257 the active
   GM takes the flag when it loads and whenever a GM connects or leaves
   (`claimLightTracker`: its own flag first, then every other online GM's
   cleared), so the tab that moves Overland's clock is also the one whose
   real-time clock those moves hold; a second GM left logged in otherwise
   ticked from a stale clock and set every move back.
2. Stops the system's real-time light clock on that tab for the move (a tick
   sent after the jump would set the clock back), and starts it again after.
3. Puts out every lit **Basic** light (torch, lantern, candle) carried by a
   player-owned PC, the same actors the system's tracker burns. Each keeps its
   `remainingSecs`, and its token's light goes out (on a tab in core's
   no-canvas mode, only the prototype token's).
4. Rebuilds the tracker's cached list and waits until it holds no PC's Basic
   light (it otherwise rebuilds only once a second, and not on an item
   update). It refuses to move the clock if the list never lets go, or if
   another tab has taken the flag meanwhile.
5. Calls `game.time.advance(seconds, { "shadowdark-enhancer": { offDuty: reason } })`,
   so `timeAdvanced` reports `offDuty`.

One chat line names the lights put out and says whether the clock moved. A
refusal, or an error part-way, never moves the clock and returns what was put
out in `doused`. When the calling GM hands the move off and gets no answer in
60 seconds, the reply says the outcome is unknown: the other tab may still have
moved the clock, so check it before calling again. Since 1.22.0 that reply
carries `unknown: true`, so a caller can tell it from a refusal it may retry.

With the system's light tracking off it only advances. A Light spell and a
Light actor dropped on the scene are left to the clock: a spell's duration is
real, and a light left behind burns out. Lights stay out afterwards; players
light them again as usual. `reason` is free text, `"downtime"` by default;
Overland uses `"downtime"`, `"carousing"` and `"rest"`. `seconds` must be 0 or
more. Since 1.18.0, 0 puts the lights out and moves no clock: Overland's camp
does that, then moves the clock itself with its encounter checks.

This relies on the light tracker of Shadowdark 4.0.6 and 4.1.0 (its cache, its
dirty flag and the primary GM flag; both checked live, 4.1.0 after its
ApplicationV2 rewrite); a later system version is checked live before it is
trusted.

## `overland` — the travel state

Added in 1.14.0 (Overland O3, #229; design `docs/plans/overland.md` §2). One
travel state per world, in the `overlandState` world setting: the setting is
the truth, only the active GM writes it, and every client re-reads it.

```js
const o = game.shadowdarkEnhancer.overland;

o.isActive();   // true while travelling (the crawl state's mode is "overland")
o.state();      // a copy of the travel state, plus derived fields:
// {
//   tokenUuid, members,            // the travel token; who travels (actor ids)
//   method, mounts, boatUuid, pushed,
//   auto,                          // the standing automatic-journey switch (1.34.0)
//   autoGoal,                      // { i, j }: the destination Resume auto walks to (1.35.0)
//   day, budget, spent,            // when the open day started (worldTime), and its points
//   pointSeconds,                  // clock seconds per point of cost, fixed at the day's start
//   weather, checks, pending, foraged,
//   sheltered,                     // after a Safe rest, until the party's first move that spends hexes: no check rolls
//   hex: { num, terrain, region, features },  // the travel token's last hex
//   hexesLeft, climate, stormy, harsh, isNight,  // derived, never stored
// }

await o.rollWeather();                 // GM: roll today's weather (1.15.0)
await o.rollWeather({ reroll: true }); // replace today's roll (Predict)
await o.startDay({ method: "walking", pushed: false, hexes: null });   // GM (1.16.0; hexes 1.20.0)
await o.setAutoTravel(true);   // party owner or GM: a clicked route runs over days (1.34.0)
await o.setAutoGoal({ i, j }); // GM or an owner: remember the journey's destination (1.35.0)
await o.resumeAutoTravel();    // GM or an owner: continue to that destination after a stop (1.35.0)
await o.resume();   // GM: finish an advance an encounter stopped (1.17.0)
await o.forage(actorId);   // the owner or a GM: forage for a travelling character (1.18.0)
await o.makeCamp();        // GM: camp for the night (1.18.0)
// { ok: true, rolled: true, weather }   rolled, stored, one chat card
// { ok: true, rolled: false, weather }  today's still holds: nothing rolled or posted
// { ok: false, error }                  a player, or the roll failed
```

**Derived fields.** `climate` is `rules.climate(hex.region, season)`, or
`null` before the rules data or a hex exists. `stormy` is true while today's
weather is a storm that still holds. `harsh` is true when the climate is harsh
always (†), or harsh in storms (*) and it is stormy. It is `null` when the
climate isn't known.

### `overland.rollWeather({ reroll? })`

Added in 1.15.0 (Overland O4, #230; design §5.1). Only a GM rolls: a GM who
isn't the active GM is forwarded there, and a player is refused. The dice are
rolled on the active GM, stored in the travel state, and posted as one chat
card with the roll.

`weather` is `{ kind, roll, rule, until, advantageNext, advantage, days }`:

- `kind` is `"stormy"`, `"fair"` or `"excellent"`. `roll` is the kept d6.
- `rule` is the world's **Weather rule** setting at the time of the roll:
  - `"western"` (the default): a d6 each day. 1 is stormy, 6 is excellent, and
    2 to 5 is fair. A 6 sets `advantageNext`, so the next roll is 2d6 keep
    highest.
  - `"core"`: a 1 is a storm lasting 1d4 dawns (`days`), and anything else is
    fair.
- `until` is the worldTime the weather holds to: the next dawn, or the storm's
  last dawn under the core rule. Until then `rollWeather()` rolls nothing and
  returns `rolled: false`, which is how a core storm goes on with no daily
  roll.
- `advantage` says whether this roll had advantage. `{ reroll: true }` always
  rolls, replacing today's weather, with the advantage the replaced roll had:
  a reroll is not the next roll.

A storm makes normal terrain difficult, and a storm in a harsh climate makes
every hex impassable. The day's movement prices hexes that way (below).

### `overland.startDay({ method?, pushed?, hexes? })` and moving

Added in 1.16.0 (Overland O5, #231; design §5.1, §5.2). GM only, forwarded to
the active GM like `rollWeather`. Refused when nobody is travelling. Resolves
to `{ ok: true }` or `{ ok: false, error }`.

Since 1.25.0 (#257), a `method` left out is read from the party
(`overland.partyMethod()`); a `pushed` left out is the standing pace
(`overland.setPace`); and a `pushed` given becomes the standing pace. Since
1.38.0 (#602) a party aboard a ship sails whatever `method` says, its speed is
the day's hexes, and `"sailing"` is refused to a party that isn't aboard; a
`boatUuid` passed (before 1.38.0 it named the boat) is ignored.

`overland.partyMethod()` (1.25.0) returns `{ method, boatUuid, mounts, ride }`:
sailing whenever the travelling party is aboard a ship (since 1.38.0, #602: the
party actor's `flags["shadowdark-enhancer"].aboard`, a Boat actor's uuid, set
by Board on the party sheet; who else is on the ship doesn't matter), mounted
when every member rides a Mount actor (its `occupants` flag), else walking;
`mounts` counts the Mounts carrying members, which eat at camp; `ride` maps a
member's actor uuid to its mount's name.

`overland.setPace("normal" | "push")` (1.25.0, GM) sets the standing pace. It
holds every dawn; when the party hasn't moved or foraged today, today's pace
and budget change too. Resolves to `{ ok, today, changed }`.

`overland.setAutoTravel(true | false)` (1.34.0; GM, or an owner of the
travelling party) sets the standing automatic journey. On, a clicked route on
the hex map runs over as many days as it takes:
the party camps when the day cannot pay for the next hex, the dawn opens the
next day by itself, and the route is drawn again from where it stands. It stops
for an encounter and resumes when `overland.resume()` clears it, and it never
moves the party while the game is paused. Automatic camps reuse the last camp's
tasks and fire; a camp left awaiting its Night is finished and the next day
opened; a camp that truly needs a choice stops with that choice named (short
rations, too few torches, an Entertain target at luck max, a gone Repair item,
or a storm-forbidden Hunt), and a night encounter waits for Resume clock. An
Entertain at a character whose luck is full turns to the next
character who can still gain it; in Pulp mode the world setting
`campPulpLuckMax` (default 4) is the cap, and standard mode uses the one luck
token the system allows. The party sheet's owner or a GM may toggle it; token
ownership alone does not. Resolves to `{ ok, auto }`.

`overland.setAutoGoal({ i, j } | null)` (1.35.0; GM, or an owner of the
travelling party) remembers the destination of the standing automatic journey.
Starting a journey from the map saves it; a stop that is not the destination —
a keyed location, a scene change, a camp decision, or any path the walk cannot
finish — leaves it saved. `overland.resumeAutoTravel()` (1.35.0; GM, or an owner of the travel token's actor) routes the
party from its current hex to that saved goal and walks on; the Travel panel's
**Resume auto** button calls it. Arriving clears the saved goal, and turning
Auto travel off clears it too. Resolves to `{ ok, autoGoal }` and `{ ok }`
respectively, or `{ ok: false, error }`.

Auto travel's day-walking (no new API): when the next hex is closed by a storm on
harsh ground, or by ground the rules make impassable today, the journey ends that
day and makes the party's own camp — the rations being short, or the storm
forbidding a chosen Hunt, opens the camp window for the table instead of closing
the day without a camp. It then opens the next dawn, up to fourteen days, and
walks on once the way opens or stops and says why. A day's catch-up check that
draws a creature pauses the days for the GM, as any encounter does.
`overland.travelBlocked({ i, j })`
answers `"terrain"`, `"storm"`, `"weather"` or `null` for a destination, on any
tab; the ground is checked first, so `"terrain"` is permanent and stops the
journey, while `"storm"` and `"weather"` are worth retrying at dawn.

A player who moves the party, sets an automatic destination, starts its day, or
camps must own the **party sheet** (the Party actor), not merely the travel token.
A refusal names that user: “<name> is not the owner of the party sheet.” Token
ownership is still what Foundry uses to let a token be moved at all; grant both
when a player should run the party.

1. **The weather** is rolled first, unless today's still holds.
2. **The budget**:
   - The base is `hexes` when given (since 1.20.0: Start day's **Hexes
     today**, so travel works before the rules data is imported), else the
     ship's `system.speed` when the party is aboard one, else
     `rules.hexesPerDay(method)`. With no base the day is refused.
   - Boarding or disembarking with a day open (#602) changes the method at
     once: the hexes spent stay spent, and the budget and clock rate become
     the new method's, pushed if the day is.
   - A pushed day has `floor(base × 1.5)` points; otherwise the base. `spent`
     starts at 0.
3. **The clock rate** is 8 hours over the base, so walking at 4 a day takes 2
   hours per point and mounted at 6 takes 80 minutes. A pushed day keeps that
   rate for its extra points. The rate is stored as `pointSeconds`, so editing
   the rules mid-day changes nothing.
4. The day's forage, checks and any stopped advance start over, and one chat
   line announces the day.

**Moving the travel token** spends the day. Nothing else prices a move: other
tokens, a combat, and moves while not travelling are left alone.

- A hex's cost is `rules.terrainCost(terrain, { weather, harsh, sailing })`, `sailing`
  while the party is aboard a ship (#602):
  - aboard, a terrain's With boat cost, and a terrain with none (land) is closed:
    roads, and the cap on a location's lava below, don't open it to a ship;
  - a storm makes normal terrain difficult;
  - a storm in a harsh climate makes every hex impassable;
  - from one path hex to another costs 1;
  - a keyed location or settlement hex (tagged `keyed_location`, `village`,
    `town`, `city`, `city_state`) is priced as the ground its book row names,
    with the row's coast, river or path added, read on the GM's client from
    the rows of the book the travel scene was made from (its print, by
    `hexMapId` or a painted copy's tagged bounds), never another book's; with no
    row, no ground in it or no print it is priced as its own tag. Only the GM's
    client holds the ground (the journals pack is GM-only and the rows say what
    lies under keyed locations not yet found): a player's route preview,
    pathfinder and pre-move check price a keyed or settlement hex as one hex,
    and the GM's charge is the truth, so a move the day cannot pay for at the
    ground's price bounces with nothing spent. One exception: a location
    whose ground is lava is priced as difficult at worst (the Terrain types
    table's difficult cost, the lesser of that and the rules' own cost), never
    impassable on foot, because a location is a place the party can reach; a
    ship still can't sail onto it. Lava on an ordinary hex, and a location on water, are
    unchanged, and a storm in a harsh climate still blocks it;
  - a hex the rules data doesn't know costs 1.
- A **displace** move (Foundry's movement action) is free. That is how a GM
  repositions the token without travelling.
- **The mover's client refuses** a move before it happens (`preMoveToken`)
  when no day is open, a hex on the way can't be entered today, or the move
  costs more than the hexes left. The budget is hard: the token bounces, with
  a message saying why.
- **The active GM re-prices** what was moved (`moveToken`). It adds the cost to
  `spent`, records the hex the token stands in with its region, and advances
  the world clock by `cost × pointSeconds`. Lit torches burn as usual. If
  quick moves together overdrew the day, the refused one is sent back with a
  displace to the last position that was paid for, and nothing is spent. So
  is any queued move that starts where a refused one ended, even an
  affordable one.

### Encounter checks and `overland.resume()`

Added in 1.17.0 (Overland O6, #232; design §5.1 step 4, §5.3, Q4, §5.7).

- **The day's checks.** Start day rolls a d12 for each check's hour: day
  checks at 06:00 + (d12 − 1) h, and night checks at 18:00 + (d12 − 1) h,
  so up to 05:00 the next morning. Checks of one half are placed in time
  order and kept at least `MIN_CHECK_GAP` (2) hours apart, so two never
  fall on the same hour. How many of each is the world's
  `overlandEncounterDay` and `overlandEncounterNight` settings at that Start
  day, 0 to 4 (since 1.25.0; the book's two and two).
  - The chance is the `overlandEncounterChance` setting, 1 to 5 in 6 (the
    book's 1), one more on a pushed day for every check, the night's
    included. Since 1.25.0 it is read as each check rolls.
  - They are stored as `checks: [{ half, at, chance, rolled, hit }]`, where
    `chance` is the one the check rolled at, `null` until it rolls.
  - The GMs see the hours in the Travel panel's Encounters step; players never see them.
  - A check whose hour went by before the day was started falls due at once.
- **Rolling them.** Every Overland clock advance (a move, and later the
  night's camp) runs from now to its target. Each unrolled check whose hour
  falls inside is rolled in time order at its hour, through
  `encounter.check({ threshold, hex, scene, label, clockLabel, travel })` on the travel
  hex and the travel token's scene.
  The table resolves at that hour, including the night columns and the moon,
  and a hit behaves as any encounter check: the pause setting, the roller, and
  the auto-rolled table.
- **A hit stops the clock** at its hour and stores
  `pending: { until, reason }`. The move itself stands and is paid for; only
  the clock waits. When no clock is left but more checks are due at that
  moment (a second check at the same hour, or a late Start day's overdue
  checks), `pending` holds them for Resume clock too. While something is pending, the travel token can't move
  on, except by displace.
- **`overland.resume()`** (GM, forwarded to the active GM; the crawl bar's
  **Resume clock**) clears `pending` and finishes the advance, rolling any later
  check on the way. If the game is paused, the active GM unpauses it first; a
  player's Resume clock is refused with a notice that the GM must unpause. A
  held encounter is the GM's to clear: a party owner's call is refused while one
  waits, whatever route it comes by. It resolves to `{ ok: true, stopped }` (`stopped` when another check hit), or
  `{ ok: false, error }` when nothing is pending.

- **Starting and ending travel** is the GM's, from the crawl bar's **Travel**
  and **End travel** (offered on a tagged hex map). Another GM's click is
  forwarded to the active GM. The travel token is the Shadowdark Extras party
  token when exactly one is on the scene, otherwise the one token the GM has
  selected. The members are that party's members, or every player-owned
  character.
- **The mode:** travel is the crawl state's `overland` mode (version 3). In it
  the Crawl Strip is off and movement tracking idle; a combat started while
  travelling hides it and returns to it. `CrawlState.isActive` is true for a
  crawl or a combat only. Ending travel keeps the travel state, so starting
  again resumes it.
- **Players:** one relayed action, Forage, for a character they own; the GM
  checks the sender from the query context. It records the forage for today;
  the check and the ration are the next pieces of the build (#233).
- The day's budget and the clock (#231), encounter checks (#232) and rations
  (#233) fill the fields above as they land; until then they keep their
  defaults.

### Forage, `overland.makeCamp()` and the underground check

Added in 1.18.0 (Overland O7, #233; design §5.4–5.6, Q6, Q8, §5.7).

**`overland.forage(actorId)`** is for a player's own character, or a GM's for
any member. It resolves to `{ ok: true }` or `{ ok: false, error }`, and the
error is also shown as a warning.

- The active GM checks the sender from the query context. It refuses when
  nobody is travelling, the character isn't a member, no travel day is open,
  the day is pushed, the day is stormy in a harsh climate, or they already
  foraged today.
- Otherwise it records the attempt, and the character's owner rolls INT: DC
  12, or 18 in a harsh climate. It is the stat-damage save prompt with a
  forage title (`StatRiders.save`), and the GM's client rolls when the owner
  is offline.
- A success adds one ration to the character's Rations stack (matched by name,
  `/^rations?$/i`, as Extras does), or a new stack from the system's gear
  pack. One chat line says what was found. Foraging takes no clock time.

**`overland.makeCamp()`**, for a GM or an owner of the travelling native Party,
forwarded to the active GM. Refused when
nobody is travelling, an encounter is pending, or no travel day is open. A
camp's dawn closes the day, so a second press after it makes no second camp.
Resolves to `{ ok: true, stopped }` or `{ ok: false, error }`.

Each step below is kept in the state's `camp`. The camp itself is saved
before its tasks and rations, and the lights as soon as they're out. On a camp
already made, Make camp goes on from the next step: after something failed, in
the same tab or after a reload. The tasks, the rations and the lights aren't
done again; a failure partway through the rations leaves the rest of them
uneaten, never eaten twice. The night runs only to the `camp.until` fixed at camp, so it's
never longer, and a creature already recorded still counts (#282 review).

1. **The camp**, before the night (since 1.25.0, GMWR p. 44). Any forage roll
   still waiting on a player is settled first, so a ration found today is
   eaten tonight.
   - **With Shadowdark Extras**, when the travel token is its party and its
     API offers `camping.open` and `camping.dawn` (shadowdark-extras#186):
     the camp window opens with `{ party, members, mounts, pushed, harsh,
     stormy, rationsEach, advanceTime: false, deferRest: true }`. It runs the
     tasks, Firewood first, and asks about torches when no fire was lit. It
     also does the rations, and keeps the rest for the dawn. When that window
     is closed or declined (`completed` not true), the saved camp is taken
     back: `camp: null`, `{ ok: false, error }`, and no clock passes. A camp
     found saved (the tab was lost while the window was open) goes straight
     to the lights and the night. An Extras without
     `camping.dawn` is treated as no Extras.
   - **Otherwise Overland eats them.** Each member eats 1 ration from their
     own stacks, or 2 when the night is harsh. One who can't cover them all
     eats none (a single ration in a harsh climate counts as none) and takes 1
     CON through `statDamage.apply`. Mounts (`mounts`) eat the same from
     whatever the members have left.

   Either way, the state's `camp` becomes
   `{ party, interrupted: null, ate: true, until, lightsOut: false }` first,
   before the window opens or anyone eats.
   `party` is the uuid of the Extras party actor keeping the rest (an
   unlinked token's own actor), or `null` without Extras. `until` is when
   camp breaks: 06:00 on the waking morning, or that morning's sunrise if it falls later (a winter
   dawn). A camp made between a summer sunrise and 06:00 breaks at 06:00 that day.
2. **Lights.** Once the camp is made, carried lights go out and keep their
   time: `time.advanceOffDuty(0, { reason: "camp" })`. A closed camp window
   leaves them lit. A refusal there is shown, and camp goes on. Then
   `camp.lightsOut` is true.
3. **The night.** The clock runs to `camp.until`, through the same advance as
   moves. A hit stops the night with
   `pending.reason === "camp"`, and `resume()` finishes it. That holds even
   for a hit at the camp's very last moment: the dawn step is still to come.
   A creature (`kind: "monster"`) met in one of the night's checks interrupts the rest; a day
   check still to roll when camp was made early doesn't. Its hour is kept in
   `camp.interrupted`, the first one only, and the held encounter carries
   `interrupts: true`. A land result such as a rockslide doesn't. With the
   clock bar off nothing is held, so nothing is recorded: the GM calls it.
   While a camp is made, a night check that some other clock move rolls
   (a GM's, after the night failed) counts the same. A camp from before
   1.25.0 gets a `camp` record here with `ate: false`, and its dawn still
   eats.
4. **Dawn.** With Extras holding the rest, `camping.dawn({ party, interrupted })`
   finishes it on the party actor that camped, even if the travel token has
   changed since: who ate and didn't succeed at Bed Down rolls CON against DC
   12, and then the rest's benefits apply. When that is canceled or fails, the
   camp stays pending with a warning, and Resume clock tries the dawn again rather
   than passing a second night. The same happens when no Extras can finish it
   at dawn (turned off, or a version without `camping.dawn`): the rest is
   still stored on the party, so it isn't dropped. Starting a new day instead
   goes on without it. When Extras has no rest waiting (`nothingPending`, as
   when the party actor was deleted), the camp breaks with a warning, and
   the chat says only when the rest was interrupted, with no CON roll. Without
   Extras, the chat says when the rest was interrupted, and the CON checks are
   the GM's. The day is closed as soon as the rest is done (`day: null`, the
   push reset, `camp: null`). Then one chat line sums up the dawn, and the new
   day's weather is rolled. The GM then presses Start day.

**The underground season check** runs on the active GM, on `timeAdvanced`, in
any mode (the party may be crawling below the hex).

- When the clock crosses a season change and the travel state's hex is deep
  tunnels, each member makes a DC 12 CHA check through the same save prompt.
- A failure costs 1d4 CHA stat damage.
- The check is made once per season crossed, at most four per clock jump.

### The sky on scenes

Added in 1.19.0 (Overland O9, #235; design §6.2, Q7). This isn't a call: the
active GM keeps the darkness and weather effect of the active scene, and of
the scene the Overland travel token is on (#294), in step with the clock,
whether or not anyone is travelling.

**Which scenes.** Each of those two scenes is written once, if it follows
the sky or shows the party's weather. A scene follows the sky when Scene
Configuration's Environment tab says so. The choice is stored as the scene flag
`shadowdark-enhancer.followsSky`: `"on"`, `"off"`, or `"default"`, which is
yes for a hex map and no everywhere else. Dungeons and interiors are
untouched unless marked. The weather has its own flag,
`shadowdark-enhancer.followsWeather`, with the same three values; `"default"`
does what `followsSky` does, so a scene that never set it is unchanged, and a
town set to `"on"` shows the weather without being darkened.

**Darkness.**
- It is 0 by day. The light eases between day and night over the four hours
  around each sun event — from an hour before sunrise or sunset to three
  hours after — on the cosine curve measured on Ember (#389). The night
  level is `1 − 0.2 × the moon's illumination` (0.8 at full moon, 1 at new).
- A tagged hex map stops at 0.6, so the overview stays readable.
- The party's region applies the Isles of Andrik's skies: the Midnight Sun
  never goes above 0.3, and the Long Dark holds the night level all day.
- It is written as `environment.darknessLevel` only when it moves by 0.02 or
  more, animated for a clock step under an hour.
- Nothing is written when the scene's darkness is locked. No other module is
  consulted; set a scene's **Follows the sky** to No to keep Overland off it.

**Weather.**
- `scene.weather` is Foundry's `rainStorm` while today's weather is stormy,
  or its `blizzard` when the region's climate is cold or freezing. On a fair
  day it is the season's effect (#294): `leaves` in autumn, nothing in
  winter, spring and summer. Nothing on an excellent day or when no
  weather holds. The table is `FAIR_DAY_EFFECT` in `sky-core.mjs`.
- Overland takes only an empty weather slot. It records the effect it put
  there as the scene flag `shadowdark-enhancer.skyWeather`, in the same
  update, and only ever changes or clears an effect it recorded that is
  still there. The record survives a reload.
- Any other effect is left alone, including a rain storm or blizzard the GM
  picked. When someone else changes Overland's effect, Overland drops its
  record and doesn't touch that scene's weather again.

**When it runs.** On every clock move (at most one write in flight), when
Overland's weather or hex changes, when a scene is activated, when the
scene's choice changes, and once on load.

## Stability notes

- Everything documented here is public surface; undocumented internals
  (direct `scripts/**/*.mjs` exports) may change without notice.
- `apiVersion` was introduced at `1.0.0`; earlier releases (≤ v0.3.0)
  exposed the same core namespaces without a version field.
- All public namespaces on `game.shadowdarkEnhancer` are documented. The
  `tokenArt`, `merchant`, `partyXp` and `recap` sections describe surface that
  already shipped — documenting them is **not** an additive API change and does
  not bump `apiVersion`.
- `1.3.0` adds `loot.resolve` and `loot.generated.{identity,plan,reconcile}`.
- `1.5.0` adds the `hexMaps` namespace (Hex Tagger, dataset builder, hand-off).
- `1.6.0` adds the `statDamage` namespace (tracked ability damage).
- `1.7.0` adds the `quests` namespace (the Quest Log) and the
  `shadowdark-enhancer.questsChanged` hook.
- `1.8.0` adds the `dying` namespace (death timers, stabilize) and the
  `shadowdark-enhancer.crawlRound` hook.
- `1.9.0` adds the `holidays` namespace (`list`, `today`).
- `1.10.0` adds the `rules` namespace (Western Reaches rules data).
- `1.11.0` adds `encounter.tableForHex`.
- `1.12.0` adds the `time` namespace and the `shadowdark-enhancer.timeAdvanced`
  hook. Holidays' Lastmoon and the encounter tables' moon columns now resolve,
  and recap entries carry `worldTime` and `gameTime`.
- `1.13.0` adds `time.advanceOffDuty`, the off-duty clock move.
- `1.14.0` adds the `overland` namespace and the `overlandChanged`,
  `overlandStart` and `overlandEnd` hooks. The crawl state is version 3, with
  an `overland` mode.
- `1.15.0` adds `overland.rollWeather` and the derived `overland.state().stormy`.
  `harsh` is now a boolean (or `null`) rather than the climate's marker.
- `1.16.0` adds `overland.startDay` and the travel state's `pointSeconds`.
  While travelling, moving the travel token spends the day's budget and moves
  the clock.
- `1.17.0` adds `overland.resume`, the options of `encounter.check`, and the
  travel day's encounter checks. The travel state's `checks` and `pending` are
  now filled in.
- `1.18.0` adds `overland.forage` and `overland.makeCamp`, and the underground
  season check. `time.advanceOffDuty(0)` now puts the lights out and moves no
  clock.
- `1.19.0` adds `time.isNight`'s `{ region }`, and the sky on scenes (the
  `followsSky` scene flag).
- `1.20.0` adds `overland.startDay`'s `hexes`.
- `1.21.0` adds `encounter.check`'s `travel`.
- `1.22.0` adds `downtime.isOpen`, and a session's `days`, moved off duty when it ends.
- `1.23.0` adds the `troubles` namespace (the Trouble tracker).
- `1.24.0` adds the `rumors` namespace and the `shadowdark-enhancer.rumorsChanged` hook.
- `1.25.0` adds `encounter.check`'s `quiet`, `hexMaps.makePlayable`, `overland.partyMethod` and
  `overland.setPace`; `overland.startDay` reads the method and the pace when they're left out.
  `overland.makeCamp` makes the camp before the night (with Shadowdark Extras' `deferRest` and
  `camping.dawn`) and needs an open travel day, and the state gains `camp` and the held encounter `interrupts`.
- `1.38.0` (#602) adds `rules.terrainCost`'s `sailing` option (a ship: the With boat cost, or impassable). `overland.partyMethod()` reads sailing from the party's aboard link instead of Boat actors' `occupants`, and `overland.startDay` sails only when the party is aboard a ship, ignoring `boatUuid`.
- `1.37.0` adds `rumors.tell` and `rumors.pick` (a rumor the GM wrote, rows the GM chose), and `announce` on `give`.
- `1.36.0` adds `overland.travelBlocked({ i, j })`, why the party cannot enter a destination today (`"storm"`, `"weather"`, `"terrain"` or `null`); the automatic journey's day-walking. `"storm"` and `"weather"` are worth retrying at dawn; `"terrain"` is checked first, is permanent and stops the journey.
- `1.35.0` remembers the automatic journey's destination as `autoGoal` and adds `overland.setAutoGoal` / `overland.resumeAutoTravel`, so a stop at a keyed location or another interruption can be picked up with Travel > Resume auto.
- `1.34.0` adds `overland.setAutoTravel`, the standing automatic-journey switch; the travel state gains `auto`.
- `1.33.0` adds `encounter.openCodex()`, the players' Encounters Met journal.
- `1.27.0` adds the `bastion` namespace (the Bastion actor type and its sheet).
- `1.4.0` adds the shared `forgeLoot.open()` preview shell. Generator rules and
  document writes remain behind the later NPC/Rival adapter implementations.
  The version policy is additive: new namespaces bump the minor version; breaking
  shapes would bump the major.
- Anything that creates or modifies documents is **GM-only** and follows the
  never-overwrite, never-delete contract — **except** generated Items in
  `world.shadowdark-enhancer--items` with `flags[\"shadowdark-enhancer\"].generated === true`, which are **replace-always**: a rerun replaces the whole document (art and properties included) at the same identity. That boundary is structural and explicit; ordinary imported Items and a generated Monster Spell (`flags[MODULE_ID].monsterSpell.generated`, same pack since A1, opposite preserve-on-conflict contract) are not overwritten. Player-initiated actions that need a
  write (loot claims, merchant transactions, item drops, luck-token gifts,
  movement rollback, downtime picks, character creation without create
  permission) are relayed to the **active GM** — see the trust model below.

## Relay trust model

Players cannot write world settings or create documents they do not own, so
every player action that mutates shared state is performed by one client: the
**active GM**. Two rules govern how that client decides whether to do it.

**1. The payload is data, never authority.** A request carries ids and nothing
else. The GM re-reads the actor, the item, the shop inventory, the loot card and
the session at handling time and recomputes prices, quantities and gating from
those documents. A forged `cost`, an inflated quantity or a fabricated item body
is not consulted, so it cannot take effect.

**2. The sender is established by the server, never by the request.** Player
actions travel as Foundry **user queries** (`CONFIG.queries` + `User#query`,
v13+), where the server stamps the sender from the authenticated socket before
delivering. The handler receives that `User` document and requires OWNER on the
actor being acted for; GMs may act for anyone.

**3. The receiving client decides whether it is the one that should act.** A
query is point-to-point, but the *sender* chooses the recipient, so "the player
addresses `game.users.activeGM`" is a property of a cooperative client and not a
guarantee. A player can send the same authenticated query to every connected GM,
and since each client has the handlers registered and its own in-memory locks,
the action would run once per GM. Every query entry point therefore opens with
`refuseQuery`, which requires this client to *be* `game.users.activeGM` — the
same gate the old socket handlers had, kept for the same reason. In a world with
a second GM (an assistant, or an always-on watchdog client) dropping it would
double every transaction.

Rule 2 is load-bearing rather than belt-and-braces. `game.socket.emit` carries
no proof of who sent a message, and `Document#testUserPermission` returns OWNER
unconditionally for any GM — so while identity came out of the payload, a client
naming any online GM satisfied every ownership check in the module. All
player→GM actions now travel that way, and the raw module socket carries
only GM→everyone broadcasts and payload-free "re-read the setting" nudges, none
of which grant anything.

**The same rule applies in reverse.** A GM→everyone push has no authenticated
sender on a raw socket either, so the merchant's transaction notices are queries
addressed to each connected player, and the receiver checks `user.isGM` on the
server-stamped sender. Stamping the GM's id into a broadcast payload and
comparing it against `game.users.activeGM` would *look* like a fix and be none:
the stamp is a payload field, so an attacker writes the GM's id into it. What is
left on the raw socket is one-to-many state nudges that carry no payload at all
— `shop:open`, `shop:close`, `downtime:sync`, `crawl:state` — where the receiver
re-reads the world setting and a forged nudge buys an idempotent re-read of what
the GM actually persisted.

**A GM can be the wrong writer too.** Renown is the one value the module adjusts
by reading it, adding a delta and writing the sum back — and "GM-only" is not
"one client": a world with an assistant GM, or with an always-on watchdog client,
has several. Two GMs awarding in the same moment both read the same value and
both write the same total, so one award is silently lost while both are logged.
`Renown.award` therefore forwards to `game.users.activeGM` whenever it is not
already running there (query `sde.renown`, registered by GM clients only), and
the receiving client re-reads the actor and applies the **delta** inside a
serialized queue. The delta is what travels; a computed total never does. The
queue is needed on top of the single-writer rule because `actor.update` awaits a
server round trip, so two awards on one client can still overlap.

The off-duty clock move has the same shape with a different writer: the
lights must go out on the GM whose tab burns them, the Shadowdark system's
primary GM, which need not be `game.users.activeGM`. It is sent there with
`queryActiveGM(name, data, { targetUser })`, and the receiving tab checks the
server-stamped sender is a GM and refuses if another GM holds the flag.

**One user, several tabs.** Foundry delivers a query to every tab its
recipient has open, answers with the first reply, and runs hooks in every tab.
So the user who does a piece of work is also one tab (#288). Each tab asks the
browser for its user's Web Lock at `init` and holds it for the life of the page.
Only the tab holding it answers a module query (they're all registered through
`registerQuery`), whoever the query is sent to: the active GM, the light-primary
GM an off-duty move is handed to, or a player asked to roll a save or a death
timer. The other tabs stay silent, so the caller gets the working tab's answer,
and a GM that isn't the right writer still refuses at once. `isActiveGM()` is
true only in the active GM's working tab, and the hooks it gates run there, as
does dying's turn start, which Foundry runs in every tab of the active GM. A
hook Foundry fires only in the tab that acted (`combatStart`, and the
`preUpdateItem`/`preDeleteItem` the scavenger snapshots in) has no tab check,
or work begun in the waiting tab would be dropped: the scavenger elects per
user, and the session recap's working tab opens a fight another tab began from
the start's own `updateCombat` (round 1, turn 0). When
the working tab closes, reloads or crashes, the browser hands the lock to the
next tab at once. The shop's notices to players (`registerQuery` with
`everyTab`) are the exception: they only close or refresh the receiving tab's
window, so every tab shows them. Every tab works, as before, where the browser
can't tell them apart: without Web Locks (plain http over a LAN), across two
browsers or devices, on different builds of the module, and in the moment
before the browser answers. A GM's own click still works in any of its tabs:
work that must run on the active GM is forwarded to the working tab, and Forge
Loot's Approve checks the user, not the tab. A save the GM asks a player for
opens in that player's working tab, the first they opened, and if nobody rolls
it within two minutes the GM's client rolls it, as when no player is online.

Two consequences worth knowing:

- **`QUERY_USER` must stay enabled for the player role.** It is on by default.
  A world that revokes it gets an explicit warning naming the permission rather
  than a dead button.
- **A refusal reaches the player who asked, and nobody else.** The GM's handler
  returns `{ok: false, error}` and that string is shown as a warning on the
  requesting client. Refusals are no longer broadcast.

Module code registering its own relay should use `scripts/shared/gm-relay.mjs`:
`relayToGM(queryName, data, {label})` on the player side, `refuseQuery(user)`
plus `authorizeActorFor(actorId, user)` on the GM side, and
`notifyPlayers(queryName, data)` for a GM→players push.

## Public hooks

| Hook | Fired when | Payload |
|---|---|---|
| `shadowdarkEnhancer.ready` | The API is live and mirrored on the module | the api object |
| `shadowdark-enhancer.contentUnlocked` | Imported content becomes available — an open Character Builder re-reads its content | *(none)* |
| `shadowdark-enhancer.partyXpAwarded` | A party XP award commits | `{ amount, label, results }` |
| `shadowdark-enhancer.lootScored` | A claimable loot card is posted | `{ totalGp, totalXp, items, source, messageId }` |
| `shadowdark-enhancer.rumorsChanged` | A Rumors Heard page was written or deleted; fires on every client, once per burst of writes | `{ ids }` — the page (or entry) ids that changed |
| `shadowdark-enhancer.questsChanged` | A quest was created, changed or deleted; fires on every client, once per burst of writes | `{ ids }` — the quest entry ids that changed |
| `shadowdark-enhancer.crawlStart` | A crawl session starts | the crawl state |
| `shadowdark-enhancer.crawlEnd` | A crawl session ends | the crawl state |
| `shadowdark-enhancer.crawlRound` | The crawl round advances, on the one GM client that advanced it (the death timers tick on it) | the crawl state |
| `shadowdark-enhancer.timeAdvanced` | The world time changes; on the active GM only, once per change | `{ from, to, dt, offDuty, crossed }` — see [`time`](#shadowdark-enhancertimeadvanced) |
| `shadowdark-enhancer.overlandChanged` | The travel state was written; on every client | a copy of the travel state |
| `shadowdark-enhancer.overlandStart` | Overland travel starts, on the GM client that started it (as `crawlStart`) | [`overland.state()`](#overland--the-travel-state) |
| `shadowdark-enhancer.overlandEnd` | Overland travel ends, on the GM client that ended it (as `crawlEnd`) | [`overland.state()`](#overland--the-travel-state) |
| `sde.stateChanged` | Any crawl-state change (mode, turn, roster, out-of-combat initiative) — this is the high-frequency one the strip and bar re-render on | the crawl state |

> **Three prefixes are in play, deliberately.** The ready signal uses camelCase
> `shadowdarkEnhancer.`; feature hooks use the module id
> `shadowdark-enhancer.`; and the crawl-state change hook uses the short
> `sde.` form. All three are existing surface kept for back-compat — match them
> exactly.
