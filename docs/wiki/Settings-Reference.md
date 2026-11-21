# Settings Reference

[← Wiki home](index.md)

Every setting the module registers, its real default, and what it actually does.

Unless noted otherwise, settings are **world-scoped**, configured by the GM for the whole world.

---

## Settings you can see

Go to **Configure Settings → Shadowdark Enhancer**. Apart from the per-user hex
coordinates switch, the battle map preload switch and the rumor quests switch, feature settings live in one of nine
pop-out windows, one per feature, each opened by its own button (**Configure**, or
**Modes of Play** for that one): Character Builder, Monsters, PC Automation, Modes
of Play, Movement, Crawl Strip, Overland, Encounters, and Loot & XP. One more
button, **Edit Rules Data**, opens the Western Reaches rules tables (see
[Rules data](#rules-data) below).

The windows are GM-only except Crawl Strip, which every user can open: a player
sees only the settings kept for their own computer there (strip off, slim, position,
card art, size, pan to each turn and tab font), not the GM's combat options.

### Hex coordinates (per user)

| Setting | Default | What it does |
|---|---|---|
| **Show hex coordinates** | off | A persistent user preference in Configure Settings. Immediately shows published numbers on numbered flat-top odd/even-column maps. Unseen cells follow the current fog; off-map, unsupported and unnumbered cells have no label. Does not alter numbering or grid calibration. |

With Shadowdark Extras active, disable its Map Coordinates feature in its Feature
Manager and reload before enabling native coordinates. Enhancer does not change
Extras' settings and keeps native labels off while the overlapping feature is enabled.

### Character Builder

| Setting | Default | What it does |
|---|---|---|
| **Ability roll method** | `3d6, Reroll if None ≥ 14` | GM-dictated method (3d6 down/assign/reroll, 4d6k3 down/assign, Standard Array, Point Buy). |
| **Lock ability rolls** | on | Hides Roll Again, Reset and Random for players once abilities are rolled. The 3d6 under-14 reroll stays. GMs are never locked. |
| **Lock talent rolls** | on | Hides Reroll for players once a class or bonus talent is rolled. Duplicates the rules say to reroll stay rerollable. GMs are never locked. |
| **Lock gold rolls** | on | Hides Roll Again and Random for players once starting gold is rolled. GMs are never locked and keep the manual gp box. |
| **Lock HP rolls** | on | Hides Roll Again, Take Max and Random for players once Level-1 HP is rolled. GMs are never locked. |
| **Portrait/token art folders** | `assets/portraits, assets/ancestries` | Folders offered as the Preview gallery, picked with Foundry's folder browser. Browsed through the GM; discovers datasheet manifests. |
| **Animate dice (Dice So Nice)** | off | Plays 3D dice roll animations for builder rolls. Chat audit card posts either way. |
| **Max Level-1 HP** | off | Sets HP to maximum hit die + CON instead of rolling. Above level 1, every level's die is maxed. |
| **Fixed starting gold (gp)** | `0` | Flat starting gold amount. `0` rolls standard `2d6 × 5 gp`. |
| **Random ancestry table** | *(empty)* | A roll table dropped here, such as the Western Reaches *Ancestry (Population)* d100, is what the Ancestry step's Random rolls. The result is matched to an ancestry by name. Empty keeps each ancestry's random weight. Importing the *Ancestry (Population)* d100 sets it here once, if you have never set it; a table you set or cleared yourself stays. |
| **Extra gear** *(menu)* | *(empty)* | GM-only picker (**Manage Extra Gear**) adding custom items to the starting shop. |

See [Character Builder](Character-Builder.md).

---

### Monsters

| Setting | Default | What it does |
|---|---|---|
| **Monster Spell library** *(menu)* | *(compendium)* | GM-only (**Build / Refresh Library**) generating a rollable Spell item for every spell embedded in your monsters, filed under Monster Spells in the module's compendium. |
| **Monster level guidelines** *(menu)* | *(shipped table)* | GM-only editor (**Edit Guidelines Table**) defining baseline stats per level. Stored as a sparse diff. |

| **Hostile monsters play their own turns** | Off | On its turn in combat, a hostile NPC walks round walls toward the nearest player character (or token set to Friendly) in the combat, stops where its attacks reach, and rolls them: every entry of an "and" line ("2 claw and 1 bite" is three rolls), one side of an "or" line (whichever lands more attacks from where it stands). **Move and attack, I end the turn** leaves the turn open for you; **Move, attack and end the turn** passes it on, for solo play. |

See [Monster Level Guidelines](Monster-Level-Guidelines.md).

Whether or not that setting is on, the Attacks box on an NPC sheet opens with
the monster's options in the book's words: **Each turn: 2 Claw and 1 Bite**,
or for a monster with a choice, **Each turn, one of:** and an option on each row.
Each attack named is a button for one swing (shift skips the roll prompt); a
special attack with no roll posts its card. The panel keeps count for the turn:
"2 Claw" reads "1 Claw" after a swing and is struck out when spent, and the
options you did not take are dimmed. It counts only while the monster is in a
running combat; outside one the buttons just roll. The count starts again when
the turn changes, or from the small reset arrow. Nothing is locked: a
spent attack still rolls. It is read from the ATK line in the
monster's description, and it is the line a monster playing its own turn follows.

What a monster playing its own turn does not do: use special attacks, features
or spells, roll morale, or apply damage (use the roll card as usual). The
"and" / "or" between attacks is read from the ATK line in the monster's notes,
which is where the system keeps it; a monster with no ATK line there treats
every attack as an "or". Only tokens set to Hostile act, and only on the scene
you are viewing.

### PC Automation

Automation for player-character rules. The pop-out keeps each class and the
renown switches under their own collapsible headings, closed by default, so the
list stays short as classes are added.

#### Spell Mishaps

| Setting | Default | What it does |
|---|---|---|
| **Auto-roll spell mishap tables** | on | Automatically rolls mishap tables on natural 1 spell fumbles (Wizard or Diabolical). Divine casters lose the spell per RAW. |

#### Duelist — Taunt

Automates the Duelist's **Taunt**: *when an enemy misses you with an attack, you
have advantage on attacks against that enemy next round.*

When an enemy misses a character with Taunt, that character gains advantage
against that specific token until the end of their next turn. A chat card logs
the effect, and attack rolls against that target apply advantage automatically.
Taunt applies only against the specific attacker, not allied enemies.

Two rules interactions are built in:
- Advantage and disadvantage cancel out normally per core rules.
- Attacks turned aside by **Parry** count as misses and arm Taunt.

| Setting | Default | What it does |
|---|---|---|
| **Automate the Duelist's Taunt** | on | Master switch for tracking and applying Taunt advantage. |

#### Duelist — Parry

Automates the Duelist's **Parry**: *once per day, an attack of your choice that
would hit you misses instead.*

When an attack lands on a Duelist, a **Parry this attack** button appears on the
chat card for the player and GM. Using it consumes a daily use, strikes through
damage on the original card, and removes damage application buttons.

If the GM already applied the damage, Parry refunds the actual lost HP (taking
into account the 0 HP floor) and clears unconscious or defeated conditions
caused by that strike.

Requires the system's **Enable Targeting** setting so the attack roll knows
which token AC it targeted. Spells targeting a Duelist use caster DCs rather than
weapon attack rolls, so Parry does not trigger on spells.

| Setting | Default | What it does |
|---|---|---|
| **Automate the Duelist's Parry** | on | Master switch for the reaction button and automatic HP refunds. |

#### Delver — Scavenger

Automates the Delver's **Scavenger** talent: *when you expend the last of a
consumable item, roll a d6; on a 5 or 6 you regain one use of that item.*

It fires when the last item in a stack reaches zero, or when an item is consumed
directly (such as drinking a potion or a torch burning out). Discarding a whole
stack does not trigger it. Gear, potions, and scrolls are tracked; wands are
not. The `1d6` rolls automatically and posts a chat card. On success, the item
returns with one use (restored lights return unlit with full burn duration).

**Master Scavenger** widens the range: one copy improves it to 4–6, a second to
3–6, where the Delver talent table caps it.

Shadowdark makes no distinction between using up a consumable and discarding or
selling it. If a Delver sells or drops their last torch, Scavenger may trigger.
If that happens, deleting the returned item resolves it.

The talent is detected by the flag stamped by the [Class Importer](Class-and-Spell-Importers.md),
or by name fallback for existing characters.

| Setting | Default | What it does |
|---|---|---|
| **Automate the Delver's Scavenger** | on | Master toggle. Off leaves the talent as plain text. |
| **Scavenger covers ammunition** | on | Allows spending your last arrow or bolt to trigger Scavenger. Turn off to restrict to gear. |

#### Renown

| Setting | Default | What it does |
|---|---|---|
| **Starting renown from CHA** | on | Seeds new PC renown from CHA modifier once; never touches non-zero or logged renown. See [Renown](Renown.md). |
| **Renown on level-up** | on | Awards 1 renown on level-up (levels 2+). Manual awards stay on the Renown dialog. See [Renown](Renown.md). |

### Modes of Play

The optional rules from the core rulebook (p.111), and Hard Luck from the Game
Master's Guide to the Western Reaches (p.30). Each mode is a box of its own
rules, and every rule switches on by itself: Deadly's death timer of 1 can run
without its DC 18 stabilize, for example. Each box has a switch that turns all
of that mode's rules on or off at once; it shows as on only when all of them
are. There is no switch for every mode together. Players are not told which
modes are on. [Modes of Play](Modes-of-Play.md) explains how each mode plays.

| Mode | Setting | Default | What it does |
|---|---|---|---|
| Blitz | **Light sources last 30 minutes** | off | Lighting a torch or lantern sets it to 30 minutes left (less if it already had less), and a light spell lasts 30 minutes. The item's own maximum is untouched, so its sheet can read "30 of 60 minutes". Shadowdark Extras' camping campfire keeps its 8 hours. |
| Chaos | **Reroll initiative every round** | off | At the start of every round after the first, everyone rolls initiative again (the system's roll, with any advantage) and the turn goes to the new top; a defeated monster on top is skipped as usual. One chat card per round lists the new order, without hidden combatants. Does nothing while the system's clockwise initiative is on, and says so once. An effect lasting "until the start of your next turn" can end early or late, because turns move. The round's turn events wait for the new order, so every combatant starts one turn a round and the new top's is the first (Shadowdark Extras' aura and template triggers still see the order from before the reroll). |
| Chaos | **Show Dice So Nice for Chaos rerolls** | off | An option, not a rule, so the Chaos switch leaves it alone: shows the 3D dice for every round's reroll. |
| Deadly | **Death timers are always 1** | off | A PC at 0 HP has 1 round to live: nothing is rolled, and this beats every timer die and bonus (a Necromancer's d6, Gladiator training's +1). See [Dying and Death Timers](Dying-and-Death-Timers.md). |
| Deadly | **Stabilizing is DC 18** | off | The Intelligence check to stabilize a dying PC is DC 18 instead of 15. A helper with a stabilize DC of their own keeps it: a Heath Witch-trained character still needs 12. |
| Deadly | **Hidden death timers** | off | An option of the dying rule, not one of Deadly's, so the Deadly switch leaves it alone and it works without Deadly's rules. The GM's client rolls each death timer blind (a GM-only roll), and the rounds left are whispered to the GM. The character's own d20 rise check still shows in chat. Players see *Dying* on the strip with no count. The count is still in the character's data, so this hides it from the table, not from a player who opens the console. |
| Deadly | **Silent death timers** | off | An option of the dying rule, like Hidden death timers, and it works without Deadly's rules. A dying character posts no roll card at all: not the death timer roll, not the rounds left, not the d20 turn roll. The dice are still rolled and still count. It beats Hidden death timers for the chat. The crawl strip is not chat: it still shows the count to players unless Hidden death timers is on too, and the count is still in the character's data. |
| Fatality | **Characters die at 0 HP** | off | There is no dying: a PC reduced to 0 HP by damage or a sheet edit gets the dead status and is marked defeated, and its turn is skipped. A Parry that undoes the blow undoes the death too. |
| Grinder | **Grinder rest** | off | The Camping rest gives back less (core rulebook p.111): rested characters roll class hit dice for HP instead of filling to maximum, get 1d4 lost spells back (the player chooses which) instead of all of them, and heal 1 point of each damaged ability instead of all of it. Class abilities and wand spells are still refreshed in full. See [Modes of Play](Modes-of-Play.md#grinder). |
| Grinder | **Grinder hit dice** | 1 | Shown only while Grinder is on. How many of the class's hit dice a rested character rolls, 1 to 4. A character with the Stout advantage rolls each die with advantage. |
| Grinder | **Damage past 0 HP is CON damage** | off | An option of Grinder, not one of its rules, so the Grinder switch leaves it alone, and it does nothing while Grinder is off. A hit that takes a character below 0 HP puts the rest on CON as stat damage, one point for one. |
| Hunter | **XP for defeated monsters** | off | When a combat ends, every character in it gets XP (a dead one does not; a dying one does) for each monster still marked defeated or at 0 HP, leaving out friendly and hidden ones: half its level, rounded down, 1 for a level 1 monster, nothing for level 0. One Party XP card per combat, logged in Session Recap. Monsters killed outside a combat aren't counted, and **Delete Encounter** on the Crawl Bar throws the fight away and pays nothing. |
| Momentum | the system's exploding damage setting | off | Shown here; it is the Shadowdark system's own setting. Advantage on repeating a failed action is granted at the table. |
| Pulp | the system's Pulp Mode setting | off | Shown here; it is the Shadowdark system's own setting (no maximum on luck tokens). |
| Pulp | **1d4 luck at the start of each session** | off | Choosing **Start New Session** in Session Recap's prompt when a crawl starts sets each player's character to 1d4 luck tokens (Continue Session doesn't), as the system's own luck macro does, and posts one card with the rolls. |
| Pulp | **Spend luck to turn a hit into a critical hit** | off | Once an attack card shows a hit, its owner gets a **Luck: critical hit** button. Damage already on the card keeps its dice and gains what a critical hit adds; damage not rolled yet is rolled once as a critical hit. Costs one luck token. |
| Pulp | **Spend luck to make the GM reroll** | off | A player whose character has luck gets a **Luck: force a reroll** button on a GM's roll they can see (not blind, not whispered to others): a Shadowdark roll card, or a plain roll showing just its total, never initiative. The roll is redone on the same card, which names who forced it; an attack's damage follows the new result. Costs one luck token, logged in Session Recap. |
| Hard Luck | **No luck rerolls on critical failures** | off | Luck tokens can't reroll a critical failure, by the system's own rule, so an effect that widens the failure range counts too. Damage rerolls and the GM's own rerolls are never refused. Before the Modes of Play window it sat under PC Automation and was on by default. |
| Hard Luck | **No luck rerolls with luck-granting effects** | off | Luck can't reroll a roll made with Bless, a Bard's Inspire, Trance or a Seer's Omen, whatever the result. Matched by the spell's or ability's name; a spell cast from a scroll or wand counts. Only the chat card's reroll can be checked: luck spent from the crawl strip or Shadowdark Extras isn't tied to a roll. |

### Movement

| Setting | Default | What it does |
|---|---|---|
| **Combat movement default (ft)** | `30` | Default movement budget per combatant turn. Rulers turn red past this from turn start. |
| **Out-of-combat movement budget (ft)** | `90` | Default budget per crawl round. Resets on **Next Round**. |
| **Enforce out-of-combat movement budget** | **off** | On: refuses moves exceeding crawl budget. Off: flags red, but allows move. |
| **Enforce combat movement budget** | **off** | On: refuses combat moves past remaining movement. Off relies on player honesty. |
| **Free movement crawl** | **off** | Dungeon crawl outside combat: no feet, crawl initiative or lock; the GM ends each round with Next Round. Hex travel is unchanged; combat keeps feet unless **Free movement combat** is on. |
| **Free movement combat** | **off** | Combat: no feet. No movement budget, ruler colours or feet left on the crawl strip. Turn order is unchanged, and Lock movement out of turn still applies when on. |
| **Lock movement out of turn** | **off** | Restricts player moves to active turns (in combat or ordered crawl). GMs and unrostered tokens are never locked. |

See [Movement Budgets](Movement-Budgets.md).

### Crawl Strip

| Setting | Default | What it does |
|---|---|---|
| **Game Master avatar** | `assets/gm-avatar.jpg` (bundled) | Portrait on the Game Master card in the crawl strip. Blank shows a plain cowled icon; click the card's portrait in the strip to change it. |
| **Turn off the crawl strip for everyone** | off | GM. Hides the strip on every screen, yours included. The Crawl Bar keeps working, and so do turns, initiative and every relay behind the strip; only the strip's cards are not drawn. A player cannot bring it back while this is on. |
| **Slim crawl strip for everyone** | off | GM. Every screen shows the slim strip: no portraits, a short card per character that is never wider than a full card and narrows as more characters are on the strip, with the name, then initiative, AC and HP, then Luck, movement and light. The card itself fills to the character's HP in the HP bar's colours, so there is no bar. The round and turn buttons shrink to a small block and the Merchant Shop button is left off (the GM has it under Tools on the Crawl Bar; players use the button on the shop's chat card). Same hover menu. A player cannot switch back to full cards while this is on. |
| **Turn off the crawl strip for me** | off | Everyone, in the Crawl Strip settings (kept per browser). Hides the strip on this computer only; the Crawl Bar and everything behind the strip keep working. Either this or the GM's switch above turns the strip off. |
| **Slim crawl strip for me** | off | Everyone, in the Crawl Strip settings (kept per browser). Shows the slim strip described above on this computer only. Either this or the GM's switch above turns slim on. |
| **Tab font for me** | Old Newspaper | Everyone, in the Crawl Strip settings (kept per browser). The face for tab labels in the Party sheet and the other Enhancer windows: Old Newspaper, Montserrat (plainest) or large Blackletter. |
| **Warn when shadowdark-crawl-helper is enabled** | on | Non-blocking notice at world load if Crawl Helper is active. |
| **Crawl strip position for everyone** | Each user picks | GM. Top, Left side or Right side on every screen. Each user picks leaves it to each player's own setting below. |
| **Crawl strip position for me** | Top | Everyone (kept per browser). The strip across the top, or as a column down the left or right side. In a column the PARTY plate and the round buttons sit above the cards, and the hover menu opens beside a card. The GM's position for everyone wins when set. |
| **Crawl strip art for everyone** | Each user picks | GM. Token art or portrait art on every card for everyone. |
| **Crawl strip art for me** | Token art | Everyone (kept per browser). Each card shows the token's art or the character sheet's portrait. A card falls back to whichever exists. The GM's choice for everyone wins when set. |
| **Crawl strip size for me** | 1 | Everyone (kept per browser). Scales the whole strip from 0.6 to 1.5. |
| **Pan to each turn for me** | Never | Everyone (kept per browser). In combat, moves your view to the token whose turn starts: Never, My turns (your own characters; for the GM, the monsters) or Every turn you can see. |

A strip with more combatants than fit at a readable size shows the run of cards around the active one instead of shrinking them further. The cut ends fade with a count of the cards past them, and the mouse wheel over the strip moves the run one card at a time. A new turn brings it back to the active card. The slim strip at the top still wraps onto a second line as before.

#### Combat (in the Crawl Strip settings)

| Setting | Default | What it does |
|---|---|---|
| **Up next alert** | on | GM. In combat, a banner tells a player when their character is up next, and the next token on the map wears an UP NEXT tag. "Next" skips the turns the strip skips (dead monsters), and players never get a tag on a hidden combatant. |
| **Combat splash screen** | on | GM. When a combat starts, every screen shows both sides in turn order for a few seconds, the same monster on the same initiative counted once with ×N. Click it to close it early. Each player sees only what their strip shows them. |
| **Roll monster initiative automatically** | off | GM. A monster added to a combat rolls its own initiative as a GM-only roll. Player characters still roll their own. |
| **Focus mode for players** | off | GM. While a combat runs on the scene a player is looking at, they don't see the scene navigation, the player list or the combat tab. The GM's screen is unchanged. |
| **Hide monsters until seen** | off | GM. A monster joins combat hidden from the players' strip and tracker, and shows the moment one of their tokens can see its token. Its token stays on the map so it can be seen. A monster already in view when it joins, or when the fight starts, shows at once. A monster you hid by hand is never revealed by this option, and showing or hiding one by hand takes it out of this option's hands. The reveal is worked out on the player's computer, so this hides monsters for drama; it does not stop a player who changes their own browser. |

### Overland

| Setting | Default | What it does |
|---|---|---|
| **Clock bar** | Everyone | Who sees the date, time and sky at the top of the screen: *Everyone*, *GM only* or *Off*. It shows on hex maps only, and hides during a combat, whatever this says. See [Clock and Calendar](Clock-and-Calendar.md). |
| **Calendar** | Gregorian | *Gregorian* is Foundry's own calendar. *Custom* uses your own months and weekdays, set with **Custom calendar** below or **Edit calendar** in the month view, along with holidays, moons and seasons; saving an edit there switches this to *Custom*. Changing it reloads the world. Does nothing while Simple Calendar, Simple Calendar Reborn, Calendaria or Simple Timekeeping is active, or while another module sets the world calendar; the setting then says so. See [Clock and Calendar](Clock-and-Calendar.md#a-calendar-of-your-own). |
| **Custom calendar** | | The window for a Custom calendar: month names and lengths, weekday names, or a whole Foundry v14 calendar config to paste or copy. |
| **Weather rule** | Western Reaches | How the crawl bar's **Weather** rolls during overland travel. *Western Reaches*: a d6 each day, where 1 is stormy until the next dawn and 6 is excellent and gives the next roll advantage. *Core rules*: a 1 is a storm lasting 1d4 days, with no roll while it lasts. |
| **Travel encounter chance (in 6)** | `1` (the book's) | A travel encounter check hits on this or less on a d6, 1 to 5; a pushed day adds one. Read at each roll, so a new chance counts from the next check. Also set from the Travel panel's Encounters step (**Adjust**). |
| **Travel encounter checks by day** | `2` (the book's) | How many checks a travel day rolls between 06:00 and 17:00, 0 to 4. A new number starts at the next Start day. Also set from **Adjust**. |
| **Travel encounter checks by night** | `2` (the book's) | How many checks a travel day rolls between 18:00 and 05:00, 0 to 4. A new number starts at the next Start day. Also set from **Adjust**. |
| **Automatic foraging** | on | At a normal pace, the day's first move rolls every member's forage for them: an INT check (DC 12, 18 when harsh) for a ration. Off, each member forages only when they press **Forage** in the Travel panel's Traveling step. |
| **Pulp luck token max** | `4` | Pulp mode only: an automatic camp's **Entertain** turns to another character once its target already holds this many luck tokens, 1 to 10. Standard mode ignores it, since a character holds one luck token there. |
| **Show weather effects** (`weatherVisuals`, per client) | on | Draws the scene's weather (rain storm, blizzard, snow, falling leaves) on this device. Turn it off on a slow device such as a Steam Deck: nothing is drawn there, the scene's weather is unchanged and every other client still sees it. It is in Configure Settings under Shadowdark Enhancer for every player, not only the GM, and takes effect at once with no scene redraw. The cloud button on the clock bar flips the same switch. |

See [Crawl Strip and Crawl Bar](Crawl-Strip-and-Crawl-Bar.md#overland-travel).

### Party

| Setting | Default | What it does |
|---|---|---|
| **Party stash** | Free allowance | How the Party sheet's shared inventory gets its slots. *Free allowance*: the party has its own 10 slots. *Donated by members*: the capacity is exactly the slots members reserve on their own sheets; a character carries a locked Party stash item for its share, and a mount spends its free gear room. Open the Party sheet's Items tab to set the reservations. Switching back to *Free allowance* removes every donation and every Party stash item. |

### Loot & XP

| Setting | Default | What it does |
|---|---|---|
| **Loot drops on combat end** | off | Defeated NPCs roll loot tables and post shared claim cards to chat. Overridden per NPC: right-click it in the Actors sidebar and pick Loot. |
| **Loot drop mode** | `Per defeated NPC` | **Per defeated NPC**: each rolls separately. **Per encounter**: one pooled roll at highest NPC level. |
| **Loot drop chance (%)** | `50` | Drop percentage chance on combat end (mode-dependent). |
| **Monster loot overrides** *(menu)* | — | GM-only list (**Review Monsters**) of every world NPC with its loot table and drop chance, editable inline. |
| **Item Drops** | on | Allows dragging items from sheets onto the canvas as pickup tokens. |
| **Treasure XP threshold — normal (gp)** | `10` | Loot worth at least this much is suggested as 1 XP when dragged into Party XP. Nothing is awarded automatically. |
| **Treasure XP threshold — fabulous (gp)** | `150` | Loot worth at least this much is suggested as 3 XP in Party XP. Magic items count as fabulous regardless of value. |
| **Magic item unique-feature chance (%)** | `100` | Percent chance generated magic items gain unique features. |

### Encounters

| Setting | Default | What it does |
|---|---|---|
| **Roll Encounters as GM-only** | on | Whispers encounter rolls and roller cards to GM only. |
| **Pause game on encounter** | on | Automatically pauses game when an encounter check hits. |
| **Auto-roll active table on hit** | on | Draws from active encounter table automatically on a hit. |
| **Chance a non-keyed hex is a point of interest** | `5` | On entering a hex that is not a keyed location, this chance in percent finds a point of interest — from the hex's own table, else its region's printed list. `0` turns it off. Each party rolls it once per hex. |

> **The encounter threshold and check frequency are set on the Crawl Bar.**
> Open **Tools** and press the options button beside **Encounter** (or right-click
> **Encounter**) to adjust either. See
> [Random Encounters](Random-Encounters.md).

### Battle maps

| Setting | Default | What it does |
|---|---|---|
| **Preload battle maps for players** | on | While you set a battle up, loads the map's art on every player's computer and shows who is ready, so the scene is there when you bring the table. Off skips the loading. It sits in the main Configure Settings list, not in a pop-out. |

See [Encounter Battle Maps](Encounter-Battle-Maps.md).

### Rumors

| Setting | Default | What it does |
|---|---|---|
| **Draft a quest for each rumor given** | on | When you give rumors, also makes a Hidden quest for each in the Quest Log. Players cannot see Hidden quests; you move one to Available to offer it. Off makes a quest only with a rumor's Promote to quest button. It sits in the main Configure Settings list, not in a pop-out. |

See [Rumors](Rumors.md).

### Rules data

| Setting | Default | What it does |
|---|---|---|
| **Rules data** *(menu)* | *(empty)* | GM-only window (**Edit Rules Data**) with the tables the Western Reaches books consult rather than roll: terrain costs and elevation, terrain types, hexes per day, hex visibility, climate by region and season, and carousing and recruiting limits. The same tables are a step of the Importer Hub. **Import from GM Guide** fills them from your own linked PDFs and shows anything it would replace first; every value can also be typed in. Nothing from the books ships, so every table starts empty, except that mountain counts as high elevation. Stored as the `rulesData` world setting and read by `game.shadowdarkEnhancer.rules`. |

The window keeps one **default** ruleset (the Western Reaches', the `rulesData`
world setting) and any number of others for other maps (the `rulesSets` world
setting, not shown in the settings menu); a scene picks its ruleset with its
`rulesSet` flag. See [Rules Data](Rules-Data.md).

## Settings edited elsewhere

These settings are edited through their feature interfaces rather than the
main settings menu:

| Setting | Default | Edited in |
|---|---|---|
| **Merchant Sell Ratio (%)** | `50` | Merchant Shop window |
| **Merchant Shop Name** | `The Merchant` | Merchant Shop window |
| **Encounter threshold** | `1` | Crawl Bar → **Tools** → **Encounter** options |
| **Encounter check frequency** | `1` (every crawl round) | Crawl Bar → **Tools** → **Encounter** options → **Check Frequency** — counted from the last check, so a mid-crawl change applies from where you stand |
| **Active encounter table** | *(none)* | Crawl Bar → drag a table over **Tools**, onto **Encounter** |
| **Encounter sources** | `["world", "shadowdark.bestiary"]` | Scripting API (use `shadowdark.monsters` on 4.x) |
| **Loot tier tables** | *(empty)* | Loot Generator → **Set up loot tables** |
| **Loot picker tables** | *(empty)* | Loot Setup window |
| **Magic forge table overrides** | *(empty)* | Magic Item Forge |
| **Token art priority / overrides / picks** | *(empty)* | Monster Art manager |
| **Hex map developer tools** (`hexMapsDevTools`, per client) | `false` | Script only; unlocks `game.shadowdarkEnhancer.hexMaps.compare` for the GM (see [Hex Maps](Hex-Maps.md)) |

To update encounter sources via script:

```js
game.settings.set("shadowdark-enhancer", "encounterSources", ["world", "shadowdark.monsters"]);
```

To enable the hex-map comparison check on your own client:

```js
game.settings.set("shadowdark-enhancer", "hexMapsDevTools", true);
```

---

## Internal state

Stored as world settings for persistence. **Do not edit these manually.**

| Key | Holds |
|---|---|
| `crawlState` | Crawl state machine (mode, turn counter, roster, out-of-combat order) |
| `overlandState` | Overland travel state (travel token, members, weather, the day's progress) |
| `sessionRecap` | Live session recap log |
| `sessionHistory` | Saved past session recaps |
| `shopInventory` · `shopLog` · `savedShopConfigs` · `shopAvailableToPlayers` · `shopAvailabilityData` · `gambleOptions` · `shopDefaultApplied` | Merchant shop state and player permissions |
| `tokenArtCompendium` | Active state of the compendium art overlay |
| `lootSetupSeen` | Flag marking whether the first-run loot nudge was shown |
| `backfillVersion` | Version stamp for legacy monster backfill |
| `enricherBackfillVersion` | Version stamp for monster text enricher pass in `sde-actors` |
| `creatureTypeBackfillVersion` | Version stamp for monster taxonomy flags |
| `monsterSpellSyncVersion` | Version stamp for Monster Spell Library refresh |
| `downtimeContent` | Unlocked downtime outcome text per book |
| `downtimeSession` | Live downtime session state |
| `downtimeSettlement` | The settlement the GM chose for recruiting a warband (empty: the party's hex) |
| `encounterMapPrefs` | The battle map picker's per-terrain choices: the pinned default (or random) and the maps switched off |
| `uniqueFeatureTableUuid` | Bound UUID for unique magic item features |

> **Version stamps (`backfillVersion`, `enricherBackfillVersion`, `creatureTypeBackfillVersion`, `monsterSpellSyncVersion`):**
> These world settings gate automated, active-GM maintenance sweeps on startup.
> Each sweep is idempotent, preserves existing and custom data, and only
> advances its stamp after a complete successful run. Partial failures retry
> automatically on the next world load.

---

## Notes

- **All settings are world-scoped.** Players cannot alter module settings.
- **`gambleOptions` ships disabled.** Configure and enable Gamble from the
  shop's Manage tab.
- **`shopDefaultApplied`** records the initial load of *The Merchant - Base*
  stock into a new world.
- Ancestry Name/Trinket and Background/Deity tables are **auto-discovered**
  from world and compendium tables by name.

---

**Related:** [Installation & Setup](Installation-and-Setup.md) · [Troubleshooting](Troubleshooting.md)
