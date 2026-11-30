# Rules Data

[← Wiki home](index.md)

The Western Reaches books keep some rules in tables you look things up in
rather than roll on: what a hex costs to enter, how many hexes a day a party
covers, how far it can see, the climate of each region in each season, and
how big a carousing event or warband a settlement can offer. **Rules data** is
where the module keeps those tables, so overland travel, carousing and hex
visibility all read the same numbers.

There are two doors to the one window, both GM only:

- **The [Importer Hub](Importer-Hub.md)'s Rules Data step**, first in the hub's
  **Manage** strip. It lists every table with its book and page and
  whether it is **Filled** or **Empty**, says what waits on each, and has the
  **Import from GM Guide** button and an **Edit Rules Data** button.
- **Configure Settings → Shadowdark Enhancer → Rules data**.

**Nothing from the books ships with the module.** Every table starts empty. You
fill them from your own PDFs with one button, or type them in yourself.

## What waits on each table

Until a table is filled, the feature that reads it falls back to a plain
default instead of stopping.

| Table | What waits on it | Without it |
|---|---|---|
| Hexes per day | Travel: how many hexes the party covers in a day | Start day asks you to type the day's hexes |
| Terrain types, Terrain | Travel: what each hex costs to enter | Every hex costs 1, and a storm can't make normal terrain difficult |
| Hex visibility | How far the party can see | The travel panel doesn't show how far the party sees |
| Climate | Cold storms: which regions turn harsh in a storm | A storm never stops travel |
| Carousing limits | Carousing: the biggest event a settlement can host | No limit from this module |
| Recruiting limits | Recruiting: the highest warband level a settlement supplies | No limit from this module |

**You are told, once.** When travel needs a table that is empty, you (the GM,
never a player) get one whispered card per table per session: for example
"Terrain costs aren't set ... Import them once from your GM Guide: Importer Hub
> Rules Data > Import from GM Guide." Its **Open Rules Data** button opens the
hub at the step. The Start day dialog's **Hexes today** hint says the same for
hexes per day, with the same button.

---

## Import from GM Guide

Link your books first, in the [Importer Hub](Importer-Hub.md) under
**Tools → Source PDFs**. Then press **Import from GM Guide**, in the hub's
Rules Data step or in the window. Both run the same import. It reads:

| Table | Book | Page |
|---|---|---|
| Hexes per day, Terrain types | Game Master's Guide to the Western Reaches | 40 |
| Hex visibility, Terrain | Game Master's Guide to the Western Reaches | 41 |
| Climate | Game Master's Guide to the Western Reaches | 43 |
| Carousing limits | Game Master's Guide to the Western Reaches | 30 |
| Recruiting limits | Player's Guide to the Western Reaches | 249 |

The tables are cut out of those pages the same way the importer reads every
other Western Reaches table (see [Table Import & Shapes](Table-Import-and-Shapes.md#rules-data-tables)).

- **Anything you already filled in is shown before it is replaced.** If the
  import would change a value you have, a preview lists each one, what it is
  now and what the book says, and you choose **Import and replace** or
  **Cancel**. Empty values are filled without asking.
- **A table it can't find is named.** Without a linked Player's Guide, for
  example, it fills everything else and tells you the recruiting limits were
  not imported.
- **So is a table it read only part of.** If a table comes out with fewer rows
  than the page prints (a different printing can wrap a cell, which ends the
  table early), the warning names it with how many rows it got, for example
  "Terrain (10 of 16 rows)". Check that table against the book and fill in the
  rest.
- **From the window, nothing is kept until you press Save.** The import fills
  the window; **Cancel** throws it away with any other change. **From the hub,
  it is saved at once**, after the same preview of anything it replaces.
- **Import everything** in the hub imports the Rules Data as its last step when
  a source PDF is linked, on the same terms: empty values are filled without
  asking and a value it would replace is previewed first. With no book linked it
  says so in one line and imports nothing.

Region names are stored the way the rest of the module spells them: the
climate table's "Bastion Mtns" becomes **Bastion Mountains**, and
"Gloaming, The" becomes **The Gloaming**.

## Editing by hand

Every value is an ordinary field, so a world without the book, or a homebrew
setting, fills the tables in directly.

- **Terrain**: one row per terrain the [Hex Tagger](Hex-Maps.md) knows, and any
  you add: type the words for a terrain the list does not have (hills, marsh,
  salt flat) into the box under the table, separated by commas, and press
  **Add**. A terrain of your own can be removed with the bin at the end of its
  row; the printed terrains keep their rows on the default ruleset. Pick a
  type, then give a hex cost, and a cost **with boat** where a boat changes it.
  A terrain with a type and no cost of its own costs what its type does in
  **Terrain types**. Impassable terrain can't be entered, except by boat when
  it has a boat cost. A party aboard a ship sails only onto terrain with a
  **with boat** cost: a terrain without one is land to a ship.
- **Elevation**: which terrains count as slight or high elevation for hex
  visibility. **Mountain counts as high** until you change it, and nothing
  counts as slight: the Western Reaches has no hills.
- **Climate**: one row per region, with a climate and a harsh marker for each
  season: **In storms** (harsh only in stormy weather) or **Always**. Type a
  name in the empty row at the bottom to add a region; clear a region's name to
  remove its row.
- **Carousing limits** and **Recruiting limits**: leave a settlement empty for
  no limit. A table with *every* settlement empty counts as not filled in, not
  as "no limits anywhere", so Shadowdark Extras' carousing keeps its own
  limits until you give this one a number.

## A ruleset for another map

The tables above are the Western Reaches'. A hexcrawl with rules of its own (a
Cursed Scroll's map, a homebrew region) should not have to overwrite them, so
the window keeps **rulesets**: the **Default (Western Reaches)** one, and as
many others as you add. Each is a full set of the same tables, with its own
terrains.

- **Ruleset** at the top of the window picks the one you are editing. What you
  typed in one is kept while you look at another.
- **New ruleset…** asks for a name, what to start from, and the terrains to
  begin with. **Nothing** starts a ruleset with only the terrains you list
  (commas between them), which is right for a map that has no arctic sea or
  lava; the box is filled in with the terrains ticked for the map you are
  viewing in the [Hex Tagger](Hex-Maps.md#the-legend) when it has any. **A copy
  of** another ruleset starts from its numbers instead.
- **Rename** and **Delete** are for the rulesets you added. Deleting one is
  only kept when you press Save, and every scene that used it goes back to the
  default.
- **The scene "…" uses** appears when you open the window on a hex map. It says which
  ruleset that scene reads, and is saved with the rest, to that scene, even if
  you move to another map while the window is open. A scene that names none
  uses the default, so nothing changes for a map you never touch.
- **Import from GM Guide** is only on the default ruleset: it fills the Western
  Reaches' tables.

Travel, hex visibility, carousing and recruiting read the ruleset of **the
scene the party is travelling on**, or the scene you are viewing when there is
no trip, so the party's terrain costs do not change because the GM looked at
another map. The "isn't set" cards only nag about the default ruleset: a ruleset
you made is yours to fill in.

## What reads it

- **Stormy weather** makes normal terrain cost what difficult terrain costs,
  and in a harsh climate makes all terrain impassable for the day.
- **Recruit a warband** ([Downtime](Downtime.md#recruit-a-warband)) offers only
  warbands up to the party's settlement's **Recruiting limit**.
- Macros and other modules read everything through
  `game.shadowdarkEnhancer.rules`; see the
  [API reference](https://github.com/DimitroffVodka/shadowdark-enhancer/blob/master/docs/API.md#rules--western-reaches-rules-data).
- The default ruleset is the `rulesData` world setting; the others are the
  `rulesSets` world setting, and a scene names its ruleset in its `rulesSet`
  flag. See the [Settings Reference](Settings-Reference.md).
