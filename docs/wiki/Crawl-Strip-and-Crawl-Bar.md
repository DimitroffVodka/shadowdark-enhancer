# Crawl Strip & Crawl Bar

[← Wiki home](index.md)

The always-on party display pinned to the top of your canvas, and the control
bar that launches the rest of the suite.

![The Crawl Strip during a crawl, showing four party members and the GM card](images/crawl-strip.png)

---

## What it does

The **Crawl Strip** is a horizontal row of cards—one per party member—showing
live HP, movement budgets, Luck tokens, and AC without
opening a character sheet.

The **Crawl Bar** sits directly underneath, changing controls based on whether
you are exploring or in combat.

The strip switches modes automatically:

| Mode | Cards shown | Order |
|---|---|---|
| **Crawl** (out of combat) | Party members added to the roster | Out-of-combat initiative order |
| **Combat** | All active combatants | Foundry initiative tracker order |

The module honors the Shadowdark system's *Clockwise Initiative* setting
automatically.

## Opening it

You do not need to open it manually. The strip and bar install themselves when
your world loads and stay pinned to the top of the canvas. The strip hides
itself when there are no active members to show.

---

## The Crawl Bar

### One row, in every mode

The bar is always one row: a badge saying what is running, the one action you
are most likely to want next, a few more, then **Tools** and **End** at the
right. Controls that would do nothing are not drawn.

### The battle map item

While a [battle map](Encounter-Battle-Maps.md) is set up or running, one more item
sits on the Crawl Bar right before **Tools**, in every mode and in the combat
row: **Battle map** and its stage, **Staged** or **Live**. Press it to open or
fold the battle's panel, which opens upward from it like Tools. The panel opens
by itself while the map is being set up and folds when the table is brought, and
it holds the same controls as before: who you are fighting, the readout of who has
the map, **Bring the table**, **Change map**, **Return to travel** and **Keep this
battle**. Only the GM sees it, and the clock bar at the top of the screen no
longer carries anything of the battle.

### In crawl mode

![Crawl Bar, crawl mode](images/crawl-bar-crawl.png)

| Control | Left-click | Right-click |
|---|---|---|
| **Crawl · Round #** | Shows current crawl round | — |
| **Next Round** | Advances round and refills movement budgets | — |
| **Add Tokens** | Adds selected tokens to crawl roster | **Reset Initiative** (clears roll order) |
| **Combat** | Starts a combat encounter from current state | — |
| **Tools** | Opens the Tools panel (below) | — |
| **End** | Ends the crawl session | — |

With no crawl running the bar shows **Add Tokens**, **Tools** and **Start**
(on a hex map, **Start** begins overland travel instead). **Next Round** and **Combat** appear once the
crawl starts.

### Tools

**Tools** opens one panel above the bar. It closes when you click outside it or
press **Esc**, and it works from the keyboard: **Enter** or **Down** opens it,
the arrow keys and **Tab** move between entries, and **Esc** puts you back on
the button.

| Section | Entries |
|---|---|
| **This travel day** (overland travel only) | Start day, Roll weather, Start a crawl |
| **At the table** | **Encounter** (opens the [Encounter Roller](Random-Encounters.md); the button beside it, or a right-click, opens the encounter menu: check, threshold, frequency, tables by terrain), [Battle map](Encounter-Battle-Maps.md) (a battle map with the party only, no encounter needed), Roll tables, [Loot](Loot-and-Treasure.md), [Magic items](Magic-Item-Forge.md), [Merchant](Merchant-Shop.md), **Safe rest** when not travelling (below), and in a crawl **Reset Initiative** |
| **Between sessions** | [Party XP](Party-XP.md), [Downtime](Downtime.md), [Carousing](Carousing.md), [Training](Regional-Training.md), [Renown](Renown.md), [Rumors](Rumors.md), [Recap](Session-Recap.md), [Pit fighting](Pit-Fighting.md) |
| **Set up** | [Importer](Importer-Hub.md), and Bastions once the world has one |

![The Tools panel](images/crawl-bar-tools.png)

**Safe rest** in Tools, or the bed button on the party token's HUD, is the
night at an inn for a town or any scene that is not overland travel; no hex
map or travel day is needed. The clock moves to the next 06:00 (or sunrise, if
later) with carried lights out, and the party token's members (from Tools,
every player-owned character) get the rest a camp gives: HP, stat damage, spells,
talents and wands back, or Grinder Mode's rolls when it is on. Nobody eats a
ration. While travelling, the party token's button is the Travel panel's Safe
rest (below), which also ends the travel day.

You can still **drag a RollTable from the sidebar onto Encounter** to set it as
your active random encounter table: drag it over **Tools** (the panel opens
while you drag) and drop it on **Encounter**.

> **Add Tokens adds only Player actors to the crawl roster.** Selected NPC
> tokens are ignored with a notice. Membership is stored by **actor ID**, so
> characters remain on the strip when switching scenes.

### In combat mode

![Crawl Bar, combat mode](images/crawl-bar-combat.png)

| Control | What it does |
|---|---|
| **Begin / End Encounter** | Starts or ends combat round structure |
| **Add Tokens** | Adds selected tokens to combat tracker |
| **Delete Encounter** | Deletes the combat and throws the fight away: no Hunter XP, no loot drops, no Session Recap entry |

Only a combat on the active scene, or one tied to no scene (the combat tracker's **+** button makes
those), puts the strip in combat. A fight left on another map does not:
the strip returns to the crawl or travel when the table moves away from it, and back into combat
when the table returns.

In combat, the strip displays one card per combatant in initiative order:

![The crawl strip in combat mode](images/crawl-strip-combat.png)

- **Dead enemies leave the strip:** Defeated NPCs and monsters dropped to 0 HP
  are removed from the strip automatically. They remain in the combat tracker so
  loot generators and session recaps can still count them. Healing an enemy
  above 0 HP returns its card.
- **Downed PCs stay on the strip:** A player character at 0 HP shows a
  **Dying** badge with its death timer (or **Stable**), and a dead one a skull.
  See [Dying and Death Timers](Dying-and-Death-Timers.md).
- **Dead PCs' turns are skipped:** A dead character keeps its card but no
  longer takes a turn.
- **Dead turns are skipped automatically:** When an enemy dies, the module
  skips their turn in the tracker automatically to keep combat moving.

---

## Starting and ending a crawl

- **Start:** Begins a crawl session and starts (or resumes) a
  [Session Recap](Session-Recap.md).
- **End:** Ends the crawl and prompts you to save, pause, or discard the recap.
- **Next Round:** Advances the round counter and refills out-of-combat movement
  budgets. See [Movement Budgets](Movement-Budgets.md).

### Rolling party initiative

Each card displays a d20 button when initiative is unrolled.

In crawl mode, GMs get a **group dice button** above the round number on the
left of the strip. One click rolls out-of-combat initiative for **all members
who have not rolled yet**. Characters who already rolled are skipped.

| Detail | Behavior |
|---|---|
| **Visibility** | GM only. Players roll using their own card's d20 button. |
| **When shown** | In crawl mode while at least one member still owes a roll. |
| **When hidden** | Hides once all roster members have rolled. |
| **Resetting** | Click **Reset Initiative** (↺) at the bottom of the same column to clear rolls. Right-clicking **Add Tokens** on the bar does the same. |

Once everyone has rolled, the GM's column also gets **Previous player's
turn** (⏪) above the round number and **Next player's turn** (⏩) below it,
like Previous Turn and Next Turn in combat. Stepping back past the top of the
order steps the crawl round back too.

### Marching order in the strip

While a party's **Marching order** switch is on, its leader and at least one
follower are on the scene and there is no combat, one person is moving everyone,
so the strip stops counting feet and turns for them, as in a
[free movement crawl](Movement-Budgets.md#free-movement-crawl):

- The **3x3 marching order** appears beside the PARTY plate, the top row the
  front, and it is the marker that the party is marching. Click a portrait to
  make that character lead (or focus it and press Enter or Space); drag one onto
  another cell to rearrange. Whoever
  may manage the party can do this, so nobody has to open the Party sheet; to
  everyone else the grid is read-only.
- The leader's card has a gold outline and a flag; hovering it names the leader.
- The movement pill, initiative dice, turn arrows and Reset Initiative are
  hidden, and nobody is locked out of turn.
- **Next Round** stays: the GM ends each round, and it still advances torches,
  light and the wandering-encounter check.

The **march switch** (the people icon under PARTY, shown to whoever may manage
the party whenever the party has a character in the crawl) turns Marching order
on and off from the strip. A gold icon on a gold fill means the party is
marching; a gold icon alone means it is on but waits for the leader and a member
to be on the map; grey is off. It
writes the same switch as the Party sheet. Switch it off, or start combat, and
feet and initiative come back as they were.

### The Crawl Order sidebar tab

During a crawl, a **Crawl Order** tab appears in Foundry's sidebar directly
beneath the Combat tracker icon. It functions like an out-of-combat turn
tracker:

| Section | Content |
|---|---|
| **Header** | Group roll button, round title, and Reset Initiative |
| **Rows** | Portrait, name, and initiative value or roll button |
| **Footer** | Turn and round controls (players see a single **End Turn** button) |
| **Popout** | Right-click sidebar icon for a floating window |

Clicking a row selects that token; players get a pan-to control on their row.

Differences from combat:

- **Next round** advances the crawl round, rolls the wandering encounter check
  when [Check Frequency](Random-Encounters.md#setting-the-frequency) says the
  round is due, and refills movement budgets.
- **Previous round** adjusts the round counter back without reverting rolls.

---

## Overland travel

On a hex map the Crawl Bar's **Start** begins travel, not a crawl: a hex map
means overland, and crawl rounds belong to every other scene. A crawl already
running when you walk onto a hex map becomes travel at the same press, and the
Session Recap carries on. Pressing **Start** with nothing running asks to track
a session, as a crawl's Start does. When the table's active scene stops being a
hex map, travel turns back into a crawl, again without ending the session;
looking at another map as a GM does not. A hex map is any scene with
a hex grid, of either orientation: one you drew by hand, one built with
Shadowdark Extras' hex creator, or a print tagged with the Hex Tagger. Nothing
has to be tagged first. It starts overland travel instead of a crawl. Overland is being built in pieces (#192). So far it
switches the mode, keeps the travel state, rolls the weather, charges each
move of the travel token against the day's hexes, moving the clock with it,
rolls the day's encounter checks as the clock reaches them, and ends the day
with forage and camp.

While you travel the Crawl Bar's badge reads **Terrain · Weather · N of M hexes
left** (the terrain is left out on a map with no terrain tags; hover the badge
for the hex number and its features). Then one main button, **Resume clock** when
an encounter stopped the clock partway through a move, or **Start day** while no
day is open (a day opens by itself at travel start; after a camp you press it), then
**Make camp**, **Tools** and **End travel**. **Roll weather** and
**Start a crawl** are in Tools under *This travel day*. Add Tokens is not shown:
the party token travels.

- **The travel plate.** While travelling, the [clock bar](Clock-and-Calendar.md)
  at the top shows the hexes left today, and its party icon opens the
  **Travel** panel:
  - the season and climate, the weather, and the travel method;
  - the day's budget;
  - each member's rations, and who has foraged today, with a **Forage** button
    on each character you own.

  The GM also sees the day's check hours and results, and the Start day,
  Safe rest, Weather, Resume clock and End travel buttons. Make camp is the GM's and a
  Party owner's. Players never see the check hours.
- **Terrain is optional.** A tag from the Hex Tagger, or the terrain Extras
  records on its hex maps, gives each hex its move cost and its encounter
  table. A hex map with neither still travels: every hex costs 1 point and
  encounters use the active table. **Start travel** says so once, when it
  starts. Without a printed number the hex's region and the hex fog's
  numbering are not known, so those parts of the encounter check are skipped.
- **No Crawl Strip on a hex map** outside a combat: the party travels there as
  one token, and the clock bar holds the top of the screen. The Crawl Strip is
  for every other scene. During a combat its combat display still takes over
  on a hex map, as everywhere.
- **Which token travels.** The party token: the Shadowdark Extras party's, when
  exactly one is on the map, or the module's own **Party**. With no party token
  on the map, Start travel puts the Party in the hex at the centre of your view.
  A player's own token never travels. The travel token wears the black party
  hex on the hex map (only there: its actor keeps its portrait). With
  Shadowdark Extras on and no Extras party of its own, the module's **Party** is
  made an Extras party too, so it opens Extras' Party sheet (members, light) rather
  than an NPC sheet; a Party made before that is joined the next time you Start
  travel with it. It starts with your player characters as members; a Party whose
  saved members are not characters in your world is not joined, and your player
  characters keep travelling. An Extras party you made yourself is always the one
  that travels, and is never joined by the module's.
- **Click to travel.** Select the party token: hovering a hex draws the
  cheapest route there, each hex with what it costs, and a tooltip gives the
  hexes, miles, points and hours. Click to walk the party there, one hex at a
  time, the clock moving with each. It stops at an encounter, a bounce, or the
  end of the day's points. Dragging the token still works as before.
- **Hex rules, not light and sight.** On a hex map (any scene with a hex grid)
  no token gives light and no token sees: a torch carried there reveals
  nothing, and players see the map as a map, with Extras' hex fog hiding what
  the party hasn't seen. The same character keeps its torch and its sight on a
  dungeon map. A 5 ft hex battle map is a hex map like any other, so it has no
  token light or sight either.
- **Who travels.** That party's members, or every player-owned character.
- **While travelling** the Crawl Strip is off and the crawl's movement isn't
  tracked. The bar shows **Overland**, today's weather once it's rolled, and the
  hexes left, followed by **Start day**, **Weather** and **End travel**. A combat started while travelling takes over as usual and
  hands back to travel when it ends.
- **Weather** rolls today's weather and posts it to chat. It holds until the
  next dawn, so pressing it again the same day only reminds you what it is.
  While you travel the weather rolls at each dawn the clock crosses, by
  itself: one roll and one card, however many days a jump skips (a camp rolls
  its own dawn). You only press it to roll early or to reroll.
  When the weather changes and the party token is on a hex map whose Shadowdark Extras Hex Fog is on, the
  hexes around the party are revealed at once for the new day, without a move.
  With the Western Reaches rule (the default) a 1 is stormy and a 6 is
  excellent, which gives the next day's roll advantage. With the core rule a 1
  is a storm for 1d4 days, with no roll while it lasts. Pick the rule under
  **Configure Settings → Shadowdark Enhancer → Overland**. A storm makes
  normal terrain difficult, and a storm in a harsh climate stops travel
  altogether. Both come from [Rules Data](Rules-Data.md): difficult terrain
  from the terrain costs, stopped travel from the climate table. The storm
  card says only what the imported rules give a storm, and says so when they
  give it nothing; the GM alone also gets a whispered card, once per table per
  session, saying which table to import and where.
- **Start day** opens a travel day. Pressing **Start** on a hex map opens it for you
  straight away; after a camp, **Start day** opens the next one at 06:00 (or sunrise, if later), and it is
  also the restart for a party with no hexes per day set. Nothing is asked: the method is read from the party (mounted
  when every member rides a mount, from the riders on each mount's sheet;
  sailing whenever the party is aboard a ship, boarded from the [party sheet](Party.md);
  else walking), and the pace is
  the standing one from the Travel panel's **Speed** step, **Normal** or
  **Push** (half as many hexes again, at the same rate). Any player whose
  character travels can change it, not only the GM. It holds every dawn
  until it's changed; changed before the party has moved, it counts
  today as well. The weather is rolled first if today's hasn't been. Every
  mount carrying the party eats a ration at camp.
- **Hexes today**: only when nothing says how many hexes a day the party
  makes (Hexes per day isn't in the [Rules Data](Rules-Data.md) yet, and no
  boat), Start day asks, with the method and the push to confirm. Its hint says
  what to press: import it once from your GM Guide (**Importer Hub > Rules Data
  > Import from GM Guide**), or type today's hexes there. The **Open Rules Data**
  button under the hint opens that step. Once the table is filled, or when
  the party is aboard a ship with a speed, Start day doesn't ask.
- **Sailing.** Board a ship from the [party sheet](Party.md) and the party sails at
  once, even mid-day: the hexes already spent stay spent and the day's budget
  becomes the ship's speed (pushed if the day is). The party token wears the
  ship's art and the ship's own token is hidden. A ship sails only where the
  Rules Data terrain table gives a **With boat** cost (water: GMWR p.41 gives
  arctic sea, lake and ocean 1); any other hex is land and bounces until the
  party disembarks. Disembark puts the ship's token back on the party's hex, and
  the party walks ashore. Start travel with only a ship's token selected is
  refused: the ship travels with a party aboard. A ship with the Crew property
  and fewer than 4 trained crew aboard, or a sunk ship, can't sail (PGWR
  p.118): Start day, each move under sail, an automatic journey and Fast travel
  say why, so boarding one mid-day, losing crew or sinking stops the sailing. An Unseaworthy ship rolls its sinking chance when a
  day starts in a storm on an ocean or arctic sea hex (see
  [Mounts and Boats](Mounts-and-Boats.md)).
- **Moving the travel token** costs each hex's terrain cost from the day's
  hexes, and moves the world clock: a travel day is 8 hours, so walking costs
  2 hours per point. Following a path from one path hex to the next costs 1.
  A keyed location or a settlement costs what the ground its book row names
  costs (a tower on a swamp, a swamp's cost), and one hex when the row names
  none or the map is not made from a known book's print; only that book's own
  rows count. A location on lava is never worse than difficult: it costs the
  Terrain types table's difficult cost or less on foot (a ship still can't sail onto it), where an ordinary
  lava hex stays impassable; a storm in a harsh climate still blocks it. The GM's charge is the one that counts: a player's route preview
  shows one hex for a keyed location or settlement, and a move the day can't
  pay for at the ground's price is sent back with nothing spent. The GM sees a
  warning saying why; the player just sees the token return to where it was.
  A move the player's own client already sees the day can't pay for is
  refused there, with a message saying why. To
  reposition the token without spending anything, move it with the
  **Displace** movement action.
- **End travel** stops travelling but keeps where the party is and the day's
  progress, so **Travel** later picks up where it left off.
- **Start** still begins a crawl, for example when the party reaches a dungeon.
  To travel again after a crawl, end the crawl first.

- **Encounter checks.** Start day sets the day's check hours, listed for you
  alone in the Travel panel's Encounters step: by the book two by day between
  06:00 and 17:00, and two at night between 18:00 and 05:00, at 1 in 6, one
  more on a pushed day. **Adjust** there (or **Settings → Overland**) changes
  the chance and how many checks by day and by night; see
  [Clock and Calendar](Clock-and-Calendar.md#encounters-while-travelling-gm).
  When a move's clock passes a check's hour, it's rolled quietly
  at that hour on the table for the party's hex, day or night columns and the
  moon included. A hit stops the clock at that hour and opens the clock bar's
  [Encounter panel](Clock-and-Calendar.md#encounters-while-travelling-gm):
  run the encounter, then press **Resume clock** to finish the rest of the move.
  The token can't move on until you do, except by **Displace**. A check whose
  hour had passed before you started the day is rolled at once, unless the
  party is sheltered after a **Safe rest**.

- **Forage** looks for food. At a normal pace it happens by itself: the day's
  first move rolls it for every traveller, with no one asked to stop. The
  button is for anyone it missed. With the **Automatic foraging** setting off,
  nobody forages until they press the button.
  - The INT roll is DC 12, or 18 in a harsh climate. The automatic roll is made
    for the character; a button forage is rolled by the character's player, or
    by you when they aren't connected.
  - A success adds a ration to their Rations.
  - Once a day, only on an open day, never on a pushed day, and nothing is
    found in a storm in a harsh climate.
  - A player can forage for their own character from a macro:
    `game.shadowdarkEnhancer.overland.forage("<actor id>")`.
- **Make camp** ends the day:
  - First the camp, in the book's order. When the travel token is a
    Shadowdark Extras party, Extras' camp window opens for the tasks.
    Firewood rolls first. With no fire after it, you're asked whether to burn
    3 torches before the starred tasks. Then everyone eats a ration, or two
    on a harsh night. Anyone without one takes 1 CON damage, and mounts eat
    what's left. Closing Extras' window makes no camp.
  - Then carried lights go out, keeping their time, as with the off-duty move.
  - The clock runs to 06:00 (or sunrise, if that is later), rolling the rest of the day's checks and the
    night's. A hit stops the night until you press **Resume clock**.
  - A creature met in the night's checks interrupts the rest; a rockslide
    doesn't, nor does a creature from a day check still to roll when you
    made camp early. The
    Encounter panel says so. At dawn, anyone who ate rolls CON (DC 12) to
    still benefit from the rest, unless their Bed Down succeeded. Extras
    rolls these checks. Without Extras, the chat reminds you to call for them.
  - The next day's weather is rolled, and you press **Start day** when the
    party sets out.
- **Safe rest** is the night at an inn or in town, the GM's, in the Travel
  panel's GM row:
  - The clock moves to 06:00 (or sunrise, if that is later) the way the
    off-duty move does, so carried lights go out rather than burn.
  - The day ends, and each living member gets the rest a camp gives: HP,
    stat damage, spells, talents and wands back, or Grinder Mode's rolls
    when it is on. Nobody eats a ration and there is no watch.
  - A camp whose tasks were rolled but whose night never came goes back to
    setup with the same choices, as Start over does in the camp window.
  - The new day starts at once, as Start day starts it: the dialog only
    asks when nothing says how many hexes a day is.
  - The party is then **sheltered**: no encounter check rolls, from a move
    of the clock or at the day's start, until its first move that spends
    hexes. The checks that fell due while it stayed in town are passed,
    not rolled on that move; the ones still ahead roll as usual. A different
    party starting to travel is not sheltered.
- **The sky.** Outdoor scenes darken with the clock:
  - Darkness is 0 by day. The fades are soft: it eases between day and
    night over the four hours around sunrise and sunset — from an hour
    before to three hours after — to a night that a full moon lightens.
  - A storm shows as rain, or as a blizzard in a cold climate. A fair day
    shows the season, and the rules for a fair day are unchanged:

    | Today's weather | Winter | Autumn | Spring | Summer |
    |---|---|---|---|---|
    | Stormy | rain storm (blizzard in a cold climate) | same | same | same |
    | Fair | nothing | falling leaves | nothing | nothing |
    | Excellent | nothing | nothing | nothing | nothing |

    Overland only ever changes or clears an effect it put there; one you
    picked on the scene yourself is left alone.

    The Weather list in Scene Configuration also has five looks of the
    Enhancer's own: Drizzle, Mist, Heavy Fog, Sleet and Dust Storm. They run
    on Foundry's rain, fog and snow shaders and are for you to pick on any
    scene; Overland never chooses them.
  - A hex map (any hex grid) counts as outdoors and only darkens to a readable
    tint. Any other scene joins in when you set **Follows the sky** to Yes in
    its Scene Configuration, on the Environment tab; dungeons are left alone.
  - The weather has its own choice there, **Shows the party's weather**. Set
    to Yes, a town or a dungeon shows the weather without being darkened; set
    to No, a hex map keeps its sun and moon but shows no weather. Default does
    what Follows the sky does, so a scene that never chose is unchanged.
  - The sky is written to the active scene and to the scene the travel token
    is on, so the map darkens and shows the weather even while a dungeon is the
    world's active scene. Each of the two must follow the sky or show the
    weather.
  - Weather changes redraw the whole scene on every screen that shows it,
    which is slow on a very large map or a weak device. Each device has a
    **Show weather effects** setting (see [Settings Reference](Settings-Reference.md)),
    also the cloud button on the left of the clock bar; turned off, that
    device draws no weather while the scene keeps it for everyone else.
  - A scene whose darkness is locked is left alone, and so is a weather effect
    you picked yourself. No calendar module is needed.
  - On the Isles of Andrik, the summer sun never sets and the winter night
    never lifts.
- **Deep tunnels.** When a season changes while the party's last hex is deep
  tunnels, each member makes a DC 12 CHA check (their player rolls), and a
  failure costs 1d4 CHA. That happens whether or not they're travelling.

### Automatic travel: one click to a far destination

Turn on **Auto** (in the Travel panel, or the **Auto On / Auto Off** button on
the clock bar) and click a far hex: the party walks there over as many days as
it takes, without anyone pressing Start day or Make camp.

- **Who can use it.** The GM, or a player who owns the **party sheet** (the
  Party actor). Owning the party's token is not enough: a player who does not
  own the sheet cannot drag the party, start its day, set a destination or
  camp. Give a player Owner on the Party actor when they should run the party.
- **The route.** Hovering a hex shows a small card with the distance, the
  movement points it costs, the hours and how many days it takes. A long route
  is a line with its total on the destination.
- **Each day.** The party walks until the day's movement cannot pay for the
  next hex, then camps. The camp repeats the last camp's tasks, stats and fire
  choice with no window, and the night runs to dawn; the next day opens by
  itself and the walk goes on.
- **It stops and tells you why** for an encounter, a camp that needs a choice
  (short rations, too few torches for the fire, a Repair item that is gone, a
  storm that forbids Hunt, or an Entertain with nobody left who can gain luck),
  a paused game, a moved token, or ground it cannot cross. A player's stop is
  also whispered to the GM. **Resume auto** in the Travel panel picks the
  journey up again from where the party stands.
- **Weather and ground.** A storm on harsh ground, or ground closed today, ends
  the day early and the party waits it out, up to fourteen days. Ground that is
  never passable stops the journey and drops its destination. A river or pass
  the party cannot cross is walked around when there is another way.
- **Entertain.** An automatic camp turns an Entertain aimed at a character
  whose luck is full to the next one who can still gain it. In Pulp mode the
  setting **Pulp luck token max** (default 4) says when a character is full.
- **Camp choices** (Travel panel, step 7) opens the camp window to change the
  saved tasks without camping.
- **Resume clock** (it used to say Continue) asks before it clears an
  encounter that is still waiting, and names it, so a mis-click does not lose it.

## The party cards

![A single crawl strip card](images/crawl-strip-card.png)

Each card displays live actor data:

| Element | Detail |
|---|---|
| **Portrait & name** | Drawn from the actor document |
| **HP bar** | Current/Max HP with color bands (Green >75%, Yellow ≤75%, Orange ≤50%, Red ≤25%, Black ≤0) |
| **AC** | Displayed as `AC n` |
| **Luck pill** | PCs only. On your own PC: left-click spends a token, right-click adds one (the GM can do both on any PC). On another player's PC: left- or right-click gives them one of yours. Each posts a chat card. |
| **Movement pill** | `remaining / budget ft`. Turns red when over budget. |
| **Light source** | PC cards: click to toggle character light source |
| **Initiative** | d20 button when unrolled; badge showing result once rolled |
| **Current turn** | Active combatant card is outlined in accent color; others dim |
| **Dying badge** | A PC at 0 HP: **Dying** with the rounds left (no count for players under hidden timers) or **Stable**. Click it to stabilize with your selected character, or, as GM, for the dying buttons |
| **Skull** | Marks a dead PC, or a defeated combatant |
| **Eye-slash** | Marks a combatant hidden from players |

Players see only the HP bar on a hostile NPC's card: no HP numbers, no AC, and
no movement pill. The same applies to an NPC whose token disposition is
**Secret**. The GM always sees the full card.

### Turning the strip off

The strip is optional. The GM can turn it off for everyone with **Turn off the
crawl strip for everyone** in the Crawl Strip settings, and any player (or the
GM) can turn it off on their own computer with **Turn off the crawl strip for
me** in the Crawl Strip settings, which is kept per browser. Either one is enough; a
player cannot bring back a strip the GM turned off.

The Crawl Bar is a separate piece and keeps working: starting and ending a crawl,
advancing turns, rolling initiative and Tools are all there. Only the strip's
cards are not drawn. The slim and GM-avatar options have no effect while it is
off.

### Slim strip

For a small screen, turn on **Slim crawl strip for me** in the Crawl Strip
settings, or let the GM turn on **Slim crawl strip for everyone** there. Either one is enough; a player cannot switch back to full cards while
the GM's is on. The strip drops every portrait. Each character is a short card
in three rows: the name, then initiative, AC and HP (the number), then Luck,
movement and the light; a dying character's badge takes a fourth row. There is
no HP bar: the card's own background fills to the HP fraction in the bar's
colours (green, yellow, orange, red) and empties as HP drops, and the HP number
takes the same colour once it is low. A card is never wider than a full one and
gets narrower as more characters join the strip, just as full cards do (movement
drops its "ft" to fit); text shrinks with it, and under 90px wide the shield,
heart and walker icons give way to colour (blue AC, green movement). A name cut
short shows in full when you hover it. The round and turn buttons shrink to a
small block, and the **Merchant Shop** button is left off: the GM opens the shop
from **Tools** on the Crawl Bar, and a player from the button on the shop's chat
card. Hovering a character opens the same action menu as a full card. A party too
big for one line wraps onto another. The Game Master card shows only its name, so
its portrait cannot be changed while the strip is slim.

### The GM card

The strip includes a **Game Master** card. Click its portrait to open a file
picker and set your avatar, or configure it under **Configure Settings → Shadowdark Enhancer → Crawl Strip →
Game Master avatar**.

### The Merchant Shop button

In crawl mode, the **PARTY** plate on the left includes a shop button. Click it
to open [Merchant Shop](Merchant-Shop.md). This button disappears in combat.

### Activating turns (GM)

In combat, each card includes a GM-only button to activate or end that
combatant's turn manually.

---

### Big fights

When more cards are on the strip than fit at a readable size, the strip stops shrinking them and shows the run of cards around the one acting. The cut ends fade with a count of the cards past them (+4), and the mouse wheel over the strip moves the run one card at a time. A new turn brings it back to the active card. The slim strip at the top still wraps onto a second line instead.

### Position, art and size

**Crawl strip position for me** puts the strip across the top or as a column down the left or right side. In a column the round buttons and the PARTY plate sit above the cards and the hover menu opens beside a card. **Crawl strip art for me** picks token art or the character sheet's portrait, and **Crawl strip size for me** scales the whole strip. The GM can set position and art for everyone, which wins over each player's choice.

### Turns in combat

- **Up next:** the player whose character acts next gets a banner, and the next token on the map wears an UP NEXT tag. Dead monsters whose turns are skipped are never announced.
- **Pan to each turn for me:** Never, My turns (your own characters; for the GM, the monsters) or Every turn you can see.
- **Combat splash screen:** when a combat starts, every screen shows both sides in turn order for a few seconds, the same monster on the same initiative counted once. Click it to close it.
- **Roll monster initiative automatically**, **Focus mode for players** and **Hide monsters until seen** are the GM's, under Combat in the Crawl Strip settings. See [Settings Reference](Settings-Reference.md#crawl-strip).

---

## The action menu

Cards you own display an action tab strip underneath. Hovering a tab opens a
panel organized in Shadowdark stat-block layout so players can act without
opening their sheets:

| Actor type | Tabs available | Contents |
|---|---|---|
| **NPC** | Actions · Abilities | Attacks, special attacks, and features |
| **PC** | Weapons · Spells · Abilities | Equipped weapons, spells/wands/scrolls, and class abilities |

- **Weapons & attacks:** Shows damage inline with melee/ranged icons. Click to
  roll using standard system attack rolls.
- **Spells:** Lists memorized spells, wands, and scrolls. Wand charges and
  scroll consumption follow system rules.
- **Hidden items:** The menu automatically hides lost spells, spent wand
  charges, broken wands, and stashed or unidentified items.
- **Abilities & features:** Click to open the item sheet for full rules text.

---

## Hidden combatants

The module automatically synchronizes `token.hidden` and `combatant.hidden`:

- Tokens hidden on the canvas produce hidden tracker combatants.
- Initiative rolls for hidden combatants are suppressed entirely from player
  chat, avoiding spoiler roll notifications.

---

## Troubleshooting

**The strip is empty in crawl mode.**  
Select your player tokens on the canvas and click **Add Tokens** on the crawl
bar. Only `Player` actors are added.

**A player card disappeared after changing scenes.**  
Cards require an active token on the current scene to calculate movement
budgets. Place the player's token on the scene.

**An enemy disappeared from the strip during combat.**  
Monsters and NPCs at 0 HP or marked defeated leave the strip automatically.
Healing them or clearing the defeated marker brings them back.

**The combat tracker jumped past a turn automatically.**  
The module automatically advances past dead combatants. Use the strip's
**Previous Turn** button if you need to take an action on that turn.

**No card is highlighted and it looks like nobody's turn.**  
The active turn pointer landed on a defeated combatant. On GM screens, this
advances automatically. If all enemies are dead, end the combat encounter.

**Two party strips appear on screen.**  
Disable the legacy `shadowdark-crawl-helper` module in your world.

**Clicking a Luck pill does nothing.**  
The character has 0 Luck tokens remaining, or the world is in classic mode where
Luck caps at 1.

---

**Related:** [Movement Budgets](Movement-Budgets.md) · [Random Encounters](Random-Encounters.md) · [Session Recap](Session-Recap.md) · [Settings Reference](Settings-Reference.md)
