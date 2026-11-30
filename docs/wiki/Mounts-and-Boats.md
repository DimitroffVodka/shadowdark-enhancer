# Mounts & Boats

[← Wiki home](index.md)

Two Actor sub-types with dedicated sheets, for *Western Reaches* mounts,
boats, and siege vehicles. Warband units have their own: see
[Warbands](Warbands.md).

![The ship sheet on the Weapons tab: a damaged galleon with a ballista ready to fire and a dismantled trebuchet](images/boat-sheet.png)

---

## Creating one

Go to **Actors sidebar → Create Actor**, then choose **Mount** or **Boat** from
the type dropdown. They register at world load alongside core types.

> **Manifest changes require a world relaunch, not a browser reload.** If the
> actor types do not appear after updating the module, relaunch the world.

### The system's own mounts

The Shadowdark system's bestiary already holds a Camel, Elephant, Griffon,
Hippogriff, Horse, Moose, Pegasus and Worg, but as plain NPCs. An NPC cannot
be ridden on the map, seated on the Riders tab or fed at camp.

**Importer Hub → Manage → Monsters → Mounts** lists all eight beside the
Western Reaches mounts. **Import** on one copies the system's own creature
into your **sde-actors** pack as a Mount, in the **Mounts** folder, with its
stats, attacks, art and token. No book or PDF is needed, and the NPC in the
bestiary is left as it is. A Mount already in that pack under that name is
skipped; one that sits only in your Actors sidebar does not count.

---

## Mount

The Mount type **reuses the Shadowdark system's NPC data model and sheet**.
Because a mount is a creature, its Abilities, Description, and Effects tabs are
**pixel-identical to a native NPC**, accepting standard Attacks, Features, and
Spells.

On top of the standard sheet, Mount adds three tabs:

| Tab | Contents |
|---|---|
| **Riders** | Party-style occupants. Drag and drop actors here. |
| **Inventory** | Physical gear. Attacks, features, and spells stay on their own tabs. |
| **Mount** | Dedicated mount-rule fields. |

Occupants and mount fields live in actor **flags**, keeping full compatibility
with the core system data model.

### Full scores and camping food

Mounts have full STR/DEX/CON/INT/WIS/CHA scores, shown in a Stats box like a character's (the pencil edits them), initialized once from
printed NPC modifiers as `10 + 2 × modifier`. Effective checks use full score
minus separate ability damage; repeated checks do not subtract it again.
Ordinary NPCs and warbands keep their models. Existing mounts adopt in place.

Listed Party mounts eat in [Camping](Camping.md) even when excluded from
deployment: own food first, Party backup only with explicit per-mount approval
for that camp. They take no PC tasks. A missed meal deals one full-score CON
damage once/day across reloads and Party changes. CON 16 (+3) becomes 15 (+2);
death is at full CON zero, not modifier zero. Riders, gear and UUIDs remain.

### Riding on the map

A character can ride a Mount actor's token on a square-grid scene (other
creatures, however big, can't be ridden). A new Mount's token is 2x2; an older one that
is smaller grows to 2x2 the moment someone mounts it, keeping its top-left
corner. Existing actors are otherwise left as they are.

- **Mount:** open the rider's Token HUD (right-click the token). A horse
  button sits in the left column when a free mount is next to it (one
  square). It climbs onto the targeted mount, or else the nearest. The rider moves
  into the mount's bottom-left square and is drawn on top of it.
- **Moving:** move the mount. The rider follows in its corner along the
  same path. The mount spends its own movement (an NPC's move from its
  stat block). The rider spends nothing for the ride, and the out-of-turn
  lock doesn't stop the rider following. If the mount's move is refused,
  the rider stays put too. Ctrl+Z on the mount puts it back and the rider
  goes back with it. In a marching party, a rider stays with its mount
  rather than following the leader on foot.
- **Dismount:** the same horse button, lit while riding. The rider stays
  where it is.

One rider per mount. The pair also ends when the rider is moved on its own
(dragged, keyboard, or rolled back) or when either token is deleted. Rider
and mount remain separate actors with their own sheets, HP and turns.

A player can mount only a Mount they own; the GM can seat anyone on any
Mount. If the GM seats one player's character on another player's Mount, the
Mount's owner can still ride it around: a connected GM moves the rider for
them.

The Riders tab is something else: it records who rides what while the party
travels overland. Riding on the map doesn't change it.

---

## Boat

The ship sheet follows your light or dark theme. Its header holds the ship's
type, cost and properties, then the hull: HP with a bar and the ship's state
(Afloat, Damaged, Sinking with rounds left, Sunk), AC, speed as hexes a day and
feet a round, passengers against capacity (its HP), and crew against required
with a warning when short. Five tabs below:

| Tab | Contents |
|---|---|
| **Overview** | Repairs, sinking tracker, Command roster with Right the ship, crew and cargo numbers, properties, weather notes. |
| **Deck** | Everyone aboard, with a role each (Passenger, Captain, Gunner, Crew). |
| **Weapons** | One card per mounted siege weapon: assembled, loaded, operator, Fire. |
| **Hold** | Cargo against gear slots; ammunition at 2 a piece, a dismantled weapon at 30. |
| **Notes** | Free-form notes. |

### Crew roles

Assign each occupant a role on the **Deck** tab with the drop-down beside
their name. The role enables vehicle actions:

- **Captain:** Controls the vessel. The Overview Command box displays the
  captain and a **Right the ship (CS3)** button. (Righting a capsized vessel is
  an optional Cursed Scroll 3 rule using DC 20 STR; Sea Wolf captains roll with
  advantage automatically).
- **Gunner:** Operates siege weapons. A weapon with no operator picked uses
  the gunner.
- **Crew:** Trained hands operating the vessel.

**Crew requirements:** WR's *Crew (C)* property requires 4+ trained crew to
move. The header's **Crew** reads aboard / required: aboard tallies Captains,
Gunners, Crew, and the **Hired crew** field. Plain Passengers do not count
toward crew requirements.

### Boat types

Canoe · Galleon · Junk · Longboat · Raft · Rowboat · Sailboat · Sloop

Picking a type in the header fills cost, speed, AC, HP, gear slots and
properties from that row of the PGWR p.118 BOATS table. The numbers come from
the boats you imported from your own Player's Guide (see below); before that
import, picking a type sets only the type and you fill the stats in by hand.

### Repairs

Damage shows as "1 week, X gp" (1 gp per HP, PGWR p.118). **Repair** restores
full HP and posts the cost to chat.

### Siege weapons

A ship with the **Weapons** property mounts up to **two** siege weapons, and a
trebuchet only on a galleon (PGWR p.118). The sheet refuses a mount that breaks
those rules. Drag a weapon onto the **Weapons** tab; it arrives dismantled and
empty. By PGWR p.119:

- **Assemble / Dismantle:** instant outside combat; in combat it takes 10
  rounds and the card counts them down.
- **Reload:** the operator's full turn. In combat the weapon can't fire that
  same round.
- **Fire:** the operator's attack (DEX plus attack bonuses, with a Normal /
  Advantage / Disadvantage (untrained) choice) and the damage in one chat card.
  Exploding dice are rolled out, Blast is noted. The weapon is then empty and one
  Siege Weapon Ammunition leaves the hold.
- Fire refuses, and says why, when the weapon isn't assembled, isn't loaded,
  has no operator, or the hold has no ammunition.

A weapon mounted before this sheet keeps working: it reads as assembled and
loaded.

### Sinking countdown

The Overview tab provides controls for taking on water: **begin sinking**,
**advance countdown**, **stop sinking**, and **sink chance** rolls.

### Capacity

Passengers do not consume cargo slots. They are tracked against the vessel's
**HP-derived passenger capacity**, reported separately from cargo slot limits.

### Notes

The **Notes** tab is a free-form area for vessel lore and port history.

---

## Importing Western Reaches mounts

Seven *Western Reaches* mounts are not in the core bestiary: Camel (silver),
Donkey, Horse (prized), Horse (war), Pony, Scrag, and Scrag (war). The other
eight on pp. 116–117 ship in `shadowdark.monsters`; those are copied from the
system, not the book (see [The system's own mounts](#the-systems-own-mounts)).

Open **Importer Hub → Manage → Monsters → Mounts** to see the full catalog.
Unimported *Western Reaches* mounts show an **Import** button (cited to
*WR pp. 116–117*).

Clicking Import on one of those extracts the pages from your own uploaded WR
PDF, parses the statblocks, and previews the requested mount. Committing saves
it directly into the **`sde-actors` compendium** under the **`Mounts`** folder
as a **Mount** actor with full statblock and custom tabs.

Mount names match both catalog style (*Horse, War*) and book style (*WAR HORSE*).
Mounts already in your library are skipped automatically.

**Bulk import:** Click **Import everything** (or **Import all N in Mounts**) to
process the entire spread in one go; the system's eight are copied in the same
run, with no spread to read. The batch reports each mount as created, already
present, or skipped.

---

## Importing Western Reaches boats

The eight boats from the *Western Reaches* Player's Guide (p. 118: Canoe, Galleon,
Junk, Longboat, Raft, Rowboat, Sailboat, Sloop) import as ready-made Boat actors.

Like all unlocks, no stats are bundled. The importer parses the table from your
own PDF (or a pasted text snippet) and commits Boat actors into `sde-actors`.

**Three ways to open the boat importer:**

- **Importer Hub → Manage → Vehicles → Boats:** Click **Import** on any unowned
  boat to grab the page table.
- **API:** Run `game.shadowdarkEnhancer.actors.importBoats()`.
- **Manual Paste:** In Importer Hub, set type to **Boats**, paste the table, and
  click **Create boats**.

Imported boats include full stat lines: HP, AC, speed, cargo slots, crew
requirements, properties, and purchase costs.

### Siege weapons

The four *Western Reaches* siege weapons (Ballista, Catapult, Crossbow (heavy),
Trebuchet) from p. 119 import into `sde-items` under **Importer Hub → Manage →
Vehicles → Siege Weapons**.

Each weapon includes damage, range, cost, 30-slot bulk, and **Blast** /
**Exploding** properties (created as native Property items), along with
**Siege Weapon Ammunition** (1 gp, 2 slots).

To arm a boat, open its **Weapons** tab and drag a siege weapon from the
compendium onto the sheet.

Each mounted weapon is a card with **Assemble**, **Reload** and **Fire** (see
[Siege weapons](#siege-weapons) above). Put the ammunition in the ship's
**Hold**.

---

## Troubleshooting

**Mount and Boat are missing from the Create Actor list.**
Relaunch your world. Manifest sub-types require a server restart rather than a
browser reload.

**A dropped actor did not become an occupant.**
Drop the actor token or sheet directly onto the **Riders** (mount) or
**Deck** (boat) tab rather than the Overview tab.

**The mount sheet looks like a plain NPC sheet.**
The extra Riders, Inventory, and Mount tabs appear alongside standard NPC tabs.
If missing, check for module load conflicts.

**Cargo slots and passenger capacity disagree.**
These are separate limits. Passengers track against HP capacity; cargo tracks
against inventory slots.

**The mount import says "No mount statblocks found".**
The extracted PDF page lacked valid `AC … LV` stat lines. Paste pp. 116–117
manually into the text box.

**An imported mount is stored as a Roll Table instead of an Actor.**
Delete the legacy roll table and re-import the mount from the Importer Hub.

**The boat import says "No boats found — paste the table".**
The PDF extractor could not parse the table cleanly. Paste the p. 118 **BOATS**
table directly into the input box.

**An imported boat was not created.**
If a boat with that name already exists in your library, the importer skips it to
prevent overwriting. Rename or delete the existing actor to re-import.

---

**Related:** [Compendium Packs](Compendium-Packs.md) · [Importer Hub](Importer-Hub.md)
