# Changelog

## [Unreleased]

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.

- **Hostile monsters can play their own turns.** A new setting under Monsters, off by default: on its turn a hostile NPC walks round walls to the nearest enemy and makes the attacks its stat line allows: all of "2 claw and 1 bite", one side of "1 club or 1 shortbow". You choose whether it also ends its turn, which is the one to pick for solo play. Special attacks, features, spells and morale stay yours. See [Settings Reference](docs/wiki/Settings-Reference.md#monsters).

## [0.23.1] — 2026-11-11

### Fixed

- **Overland travel no longer ignores a party whose members were deleted by hand.** A party placed out on the map with Place / Recall stayed marked as out after its members' tokens were deleted, and travel then charged nothing for walking the party token: no hexes spent, no time passed, no fog lifted. The party now counts as out only while one of its placed members is still on the scene.
- **A Custom calendar now takes effect.** Since 0.21.0 Save in the calendar editor kept the months and weekdays and reloaded the world, but the world stayed on the Gregorian calendar. After updating, reload once; the saved calendar is used as it is, with nothing to re-enter.

## [0.23.0] — 2026-11-11

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.

- **Pick the landing table's map.** The landing page editor has a Map field: the party's overland map, as before, or any scene in the world. The table's framed map opens that scene, and on Save the editor lays a small copy of that map's picture on the framed map, so the picture on the table is the map players will open. The picture is fogged for each player as the map is: only the hexes their party has explored, or on a map with token vision only what their fog of war has kept. See [Town landing page](docs/wiki/Town-Landing-Page.md#the-map).
- **The landing table pauses the game** when it goes up for everyone, and players can open its Map only while a GM is connected, so nobody wanders a map between sessions.
- **The landing table names the party.** The plaque above the portraits shows the party's name instead of "Party".

### Changed

- **Verified on Foundry 14.370 and Shadowdark 4.1.0.** Shadowdark 4.0.6 keeps working.

### Fixed

- **Torches count again on Shadowdark 4.1.0.** The system's 4.1.0 update clears the light template that camping and the party supplies readout used to recognise a torch, so after the update the camp fire found no torches to burn and the clock bar showed none. A torch is now recognised on 4.1.0 and on 4.0.x alike; lanterns still don't count.
- **"Double Close" NPCs get a movement budget.** Shadowdark 4.1.0 adds a Double Close move for very slow creatures; in combat they now get 10 ft per turn instead of the default.

## [0.22.0] — 2026-11-09

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.

- **Level-0 characters in the Character Builder.** The footer's Level picker now starts at 0. A level-0 character gets the system's Level 0 class, hit points from CON (minimum 1), no gold, and starting gear rolled on the system's level-0 gear table at no cost, the same character the system's own generator makes. **Roll several** beside it creates a batch of random level-0 characters at once (4 by default) for a funnel. See [Character Builder](docs/wiki/Character-Builder.md).
- **Import a third-party book.** A new button on the first page of the Importer guide and on the Importer's Paste tab. Choose a third-party adventure, a zine or your own PDF, from your computer or one already on the server. The book's name is filled in from the file name and you can change it. The Importer reads every page and opens the Preview tab with the monsters, items, spells and tables it found, filed under that name. Nothing is created until you press Create there, and you can remove a wrong guess first. Source PDFs → Another book does the same when it links a book, and fills the name in too.

### Fixed

- **The Importer finds monsters printed inside room text.** With the type left on Auto, a statblock in the middle of a room description was missed unless a blank line came before its name; an adventure could come out with two monsters where it prints twenty. Auto now picks them up, and the room text above still goes to items and tables. A whole book keeps one copy of a statblock it reprints word for word; a copy that differs in anything stays, for you to judge on Preview. A two-column table that runs on over the page comes through as one table. Attacks are also read when the book prints no comma before MV.
- **The Importer reads monster names that aren't in capitals.** Books that print names in Title Case ("Bat, Giant"), or whose font comes out in mixed case (The Sunken Schola of the White Witches), imported as one monster with every stat block welded into it, or as nothing at all. Each monster now comes in on its own, in Auto and Monsters mode, including a stat block printed in the middle of a room's text; its features stop where the room text picks up again.
- **Leaving the Monster Creator while it loads no longer throws an error.** Switching to another tab of the Encounter window, or closing it, before the creator had finished drawing left a red error in the console. It now simply stops.

## [0.21.0] — 2026-11-09

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.

- **Fog brush for hex maps.** A new button in the Hex map toolbar opens a small window: drag across the map to reveal hexes, or to hide them again, up to 19 hexes across. Hold Shift for the opposite. It paints the map of the party you have selected, or everyone's with no party in view, and it leaves visits, keyed locations and first-entry tables alone.
- **Calendar: Gregorian or Custom.** A new world setting in the Overland settings. Gregorian is the default and changes nothing. A GM presses Edit calendar in the month view (or the Overland settings) and saves: the world switches to Custom and reloads. Save with nothing changed leaves the world on its calendar. Custom uses your own month names and lengths, weekday names, holidays (shown in the month view, for players too), moons (any number, each with its own cycle and starting day, on the sky dial and in the month view; the first is the one encounter tables read) and seasons, or a whole Foundry v14 calendar config pasted in, with moons and holidays beside it, and you can copy yours out to share it. Foundry has no days outside the week, so Dolmenwood's Wysendays can't be modelled. On a Custom calendar the clock, travel hours, sunrise and night, entries and quests all carry on, the month view takes months of any length and any length of week, and the equinoxes and solstices sit where the sun's day length turns. Eclipses and the gods' holy days hide: they are Earth dates. No calendars are bundled. When another module sets the world calendar, or Simple Calendar, Simple Calendar Reborn, Calendaria or Simple Timekeeping is active, this setting steps aside and says so. See [Clock and Calendar](docs/wiki/Clock-and-Calendar.md#a-calendar-of-your-own).
- **Days in the month view open like a normal calendar's.** Clicking a day opens its panel and it stays open, so a double-click works and lands in the title box. A GM adds a note, quest or holiday right there, and clicks anything they added to change its title, details, kind, date or GM only, or to delete it. The separate form under the list is gone. A holiday comes back every year on that month and day, on Gregorian worlds too, without changing the world's calendar. Players see the same panel, read only, without GM-only items. See [Clock and Calendar](docs/wiki/Clock-and-Calendar.md#entries).
- **Drag any item into the Loot window.** An item dragged from a compendium, the Items directory or a sheet onto the Loot Generator becomes an entry you can post to chat for the party to claim, give, or drop on the ground.

### Changed

- **The exported character sheet has a plain heading.** Export to PDF no longer prints a blackletter "Shadowdark" title. The pages read **Character Sheet** and **Spells & Notes**, marked "Designed for use with Shadowdark RPG", so the sheet can't be mistaken for an official one. All its fields are unchanged.
- **Players can give a party item to a character.** The Give button on the Party sheet's item and gem rows was GM-only; an owner of the party now has it too. The GM's tab does the move, so it works for characters the player does not own.

### Fixed

- **Party portraits on the landing page stay behind what stands in front of them.** With five in the party, the fifth portrait was drawn over the hourglass. A portrait is now hidden wherever its frame is, so the hourglass covers it as it covers the frame.
- **A new world no longer overwrites another calendar's date.** The campaign start jump to 12 March 1348 is counted in Foundry's own calendar, so a world running Simple Calendar, Simple Calendar Reborn, Calendaria or Simple Timekeeping, or any world calendar that is not Foundry's, read those same seconds as a different date. The jump now skips those worlds. It runs once, so a world it already moved keeps its date until a GM sets it back.
- **Tables from Build Table roll their creatures.** A row that links a creature rolled as "Environmental Result" with no Place button, and showed as a flavor row in the table preview. It now rolls the creature, with its count, and can be placed. Imported tables, which name creatures in the row's text, were not affected.
- **The Character Builder shows The Lost as chaotic.** The Shadowdark system ships them as neutral, so the deity card, the mismatch warning, the suggested alignment and a random deity all treated them as neutral.
- **The Character Builder's preview counts stat talents.** A "+2 to Strength" talent, or a "+2 to a stat" you picked, now shows in the preview's scores before you create the character, not only on the finished sheet.
- **The Character Builder lets you spend "+2 points to distribute to stats".** A talent roll of 12 that gives Distribute to Stats now offers its talents, as the system's Level Up does: take one +2, or two +1s on different stats. The Bard's 7-9 and the Warlock's 3-6 need both +1s picked too. The points are talents on the sheet, so they work whatever ability score method the GM set. The same goes for patron boons, extra talent rolls and level-up in the builder. ([#568](https://github.com/DimitroffVodka/shadowdark-enhancer/issues/568))
- **Icon buttons show up with Multi Token Edit installed.** That module ships a global `.ui-icon` rule that pushes every icon glyph off its button, so the Enhancer's icon buttons (Give, Delete and the rest) looked empty. The Enhancer windows now reset it.
- **Gems on the Party sheet can be removed.** Gem rows now have the same Give and Delete buttons as other party items; before, a gem dragged onto the sheet could not be taken off.

## [0.20.1] — 2026-10-26

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.

- **Grinder Mode is the Enhancer's own.** The Camping rest follows it: a rested character rolls their class hit dice for HP (1 to 4 of them, Stout with advantage) instead of filling to maximum, gets 1d4 lost spells back, and heals 1 point of each damaged ability instead of all of it. When the roll does not cover every lost spell, the character's player chooses which; the rest finishes first and does not wait for the choice. A world that was running Grinder in Shadowdark Extras brings Extras' two settings across once, the first time it loads this version, and never reads them again. See [Modes of Play](docs/wiki/Modes-of-Play.md#grinder).
- **Damage past 0 HP can become CON damage.** An option of Grinder (off by default): a hit that takes a character below 0 HP puts the rest on CON as stat damage, one point for one. At 1 HP, a hit for 5 leaves 0 HP and 4 CON damage; at 0 HP the whole hit goes to CON. Temporary hit points are spent first, CON 0 is death, and dying works as usual otherwise. See [Modes of Play](docs/wiki/Modes-of-Play.md#grinder).

### Changed

- **Tab labels you can read, and a setting for them.** The tabs on the Party sheet and the other Enhancer windows were blackletter in grey, which some players could not read. They now use Old Newspaper (the book's section-title face) in the normal text colour. **Tab font for me** in the Crawl Strip settings switches this computer to Montserrat or to large Blackletter.
- **The Modes of Play window no longer shows Shadowdark Extras' Grinder settings.** Grinder is the Enhancer's own now (above). Extras' switches still decide Extras' own camping rest for a camp begun there.

## [0.20.0] — 2026-10-21

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.

- **The landing page is a table you sit at.** One page for everything: a candle-lit table, rendered for the module, seen from a seat at it. The things on it are the buttons: the quest tome (its pages list the active quests with tick boxes), the coin chest (the party's coin; it opens to the market), the dice cup (games), the goblets (carousing), the framed map, the sealed letter (rumors), the hourglass (downtime), the journal and the tied scrolls (session recaps). The thing under the pointer comes up in warm light with its name. The framed map is a hand-inked campaign map (coast, mountains, forests, a river, roads and towns, a compass rose), and the chest is warm oak and brass that shows in the candle-light.
- **The party at the table.** Each member's portrait stands in a frame on the table; hover for name, level, class, hit points and purse, click for the sheet (players: their own).
- **A session title and a day dial.** The GM types the session's title on the card on the table; the dial follows the world's clock.
- **One click there and back.** The toolbar's Landing page button takes everyone to the table (made the first time, with nothing to set up) and back to where they were; travel on a hex map waits. While the table is up it fills the screen and Foundry's bars step aside; the GM keeps a small bar under it.
- **The market follows the settlement.** Standing on a village, town, city or city-state hex, the table's market is stocked for that size; the GM can change it under the table.
- **The framed map** shows the player who presses it, alone, the overland map with what their party has explored, with a Back button.
- **A demo you can share.** The manual has a playable demo of the table: [the landing table demo](https://dimitroffvodka.github.io/shadowdark-enhancer/demo/landing-table/).
- **Shops, games and a sales log at the table.** The pencil in the bar under the table opens its settings: name the town, pick the NPCs that are its merchants, and set each one's role, pitch, prices and buy-back. A merchant's shop is its NPC's own items, so a player buys and sells as their character with no GM connected: a buy only changes the buyer, and what is left on the shelf is the NPC's quantity less what every character has bought. Every ware shows what it is, from the item's own stats (a weapon's range, damage and properties, an armor's AC, the slots it takes) and the start of its description, with an info button for the rest. Adventure treasure (a golden rose, a gold charm necklace) is never shop stock, and the rolled market leaves out siege engines. A GM can make a ware never run out and restock one merchant or every shop; a restock writes nothing to any player. The GM can also open a games table with a tick box per game (a coin toss, a dice duel, a fortune wheel and a card draw settle on one roll; Beholder's Bluff and three-dice Brag are hands of betting over hidden dice, the death roll has a doubling stake, the roulette a board of chips and blackjack hits, doubles and splits against a dealer who draws to 17 and pays a natural 3 to 2, each at a table of its own against a house that plays from what it can see; all with the player's own coins, a largest bet and a house share of winnings set per town, and no GM connected), and a sales log that lists every purchase, sale and game at the town's tables with the town's totals, read from the chat cards so it works with no GM connected. See [Town Landing Page](docs/wiki/Town-Landing-Page.md).
- **The town shop has a cart, haggling and a take-back list, shelves restock by themselves, and the GM can generate a merchant.** For players: **Add to cart** replaces the instant Buy. Put wares in the cart (the same ware stays one line), change quantities with plus and minus, watch the running total and press **Checkout** once: one purchase, one chat card and one line in the sales log. The shop checks the prices again at checkout and charges nothing if they moved, and a ware card now shows exactly what will be charged, a partly sold bundle included. If a downtime extortion swing is armed it applies to the dearest line only and is spent only if that line is bought. **Haggle** sits in the shop header: once per merchant per restock, roll d20 plus your Charisma modifier. A natural 20 or a total of 20 or more takes 25% off every price at that merchant until it restocks; 17 to 19 takes 15% off, 14 to 16 takes 10%, 11 to 13 takes 5%, 8 to 10 changes nothing, 5 to 7 adds 10%, 2 to 4 adds 25%. A natural 1, or a total of 1 or less, gets the character thrown out of that shop for good: it shows closed to them, they cannot buy, sell or take back, until the GM presses **Pardon** in the shop header. At Charisma +0 that is 1 chance in 20 on every try, and a try comes back at each restock. The roll appears in the chat only after the result is saved. Haggling changes what you pay, never what a merchant pays you. The **Sell** tab now has **Sold here**: what a character sold to this merchant (the newest ten, kept through restocks), each with a **Take back** button that charges exactly what the character was paid, with no markup, haggle or swing, and returns the item with its own flags. A sale whose coins could not be saved now gives the item back instead of reporting success. For the GM: each merchant in the landing page editor has **Restock (days)**; when the world day turns, the active GM's client puts the shelf back once the days are up (0 keeps it by hand, a long jump in the clock restocks once, and the Restock buttons restart the count). Each merchant also has an **Allows haggling** box. Saving the editor no longer undoes a restock or a hide that happened while it was open. **Generate merchant** at the foot of the merchants list makes an NPC for a kind of shop (general store, weaponsmith, armorer, outfitter) and a settlement size (village, town, city or city-state), in a folder named after the scene, and adds it to the page with the kind as its role; cancelling the editor afterwards leaves the NPC in its folder. Every ware the shop could carry is rolled once against its rarity at that size: common goods are always in stock, rare goods turn up now and then even in a village, and a restock rolls the shelf again while items you added by hand stay. Weapon kind, range and damage, armor AC, slots, properties and a short description with a Details control are now also on the town Sell tab, the GM Merchant Shop window (Buy, Catalog and Sell) and the Bastion Shop. See [Town Landing Page](docs/wiki/Town-Landing-Page.md).
- **Liar's dice joins the town's games of chance, for two to six at a table: you, other players, and the house's players.** A game at the games table: five dice each under cups, you bid how many of a face lie under every cup (ones are wild) or call the last bid a liar, the loser of a round loses a die, and the last seat with dice takes the pot. **Play** opens a set-up screen: how many of the house's players (each with a name and its own way of playing: careful, steady or reckless) and how many seats for other people. With no seat for anyone else the match starts at once; otherwise a lobby opens, other players see the table listed above the games (and a notice) and can sit down, and the host starts it (seats nobody took are played by the house). Each person puts the table's wager in when they sit down and only their own client moves their own character's coins, so it works with no GM connected. The winner takes the pot, less the town's cut of the winnings (a person who beats three of the house's players is paid 3 to 1); someone who leaves a match forfeits their wager and their dice go, someone who leaves the lobby gets theirs back, and if the host calls a table off (or drops off the world) every other person gets their wager back. The host's client runs the table and sends each person only their own dice, so nobody is shown another seat's dice before a call; the house plays from what a player could see, never from the dice under the other cups. Your dice are drawn as ivory dice with pips, apart from the dark buttons of the bid panel, and a new round's dice tumble in so a roll is never missed. Every person's result goes in the chat and the sales log. A **How to play** button on the game's card (and a ? on every Liar's dice screen) opens the rules in plain language with a worked example, and a line at the table tells you what your move is. The house's players never look at anyone's dice: their move is worked out from their own dice, how many are hidden and the bids, and a test swaps every other seat's dice over hundreds of random tables and checks it never changes.
- **The house can only lose so much in a session.** A table's games pay out at most 50 gp a session in a village, 100 gp in a town, 500 gp in a city and 2,000 gp in a city-state, counted from what players won there (less what they lost) since the Session Recap's session began, or, between sessions, since the last saved session ended. A win bigger than what is left is paid only what is left, and the card says so; once the house is out, the games take no more wagers until the next session.
- **Carouse and Rumors at the table.** Carouse (the goblets) opens the party's Carousing tab for the GM, and for a player only while a party they can see has a night open and a GM is connected. Rumors (the sealed letter, off on a new table; tick it in the page's settings) gives rumors for the GM and opens the Rumors Heard journal for a player once it exists. The games table and the sales log close with the page. See [Town Landing Page](docs/wiki/Town-Landing-Page.md).
- **Maps for this world: one list, one button per map.** The quick guide's first page has a **Maps for this world** button once your books are imported. It lists every map your books come with — the Western Reaches A0, each Cursed Scroll hex map and every adventure map — under its book, and each row shows one thing: **In this world**; **Load**, which brings the map in from the *Adventures* compendium with its pins and journals (only what is missing is created); or **Add map file**, which takes the picture from your computer and builds, numbers and pins it the way the guide does (both halves at once for the Black River). A hex map built before its book was imported still loads, and its row names the book to import for its pins. **Advanced importer** at the bottom opens the hub.
- **Bringing a hex map into the world offers the quick guide's terrain step again.** Loading a hex map from the compendium (with **Load**, or the compendium's own **Import**) asks **Set up the terrain?**; **Open the quick guide** opens the guide's Terrain page on that map, as the first import used to, instead of leaving it for the Hex Tagger. A map you tick on the guide's Ready page is set up the same way right after the import, and the Western Reaches A0 is numbered and made playable first.
- **A hex map you skipped can still be set up with the quick guide.** A hex map already in the world whose terrain was never named (you answered **Not now**, or it was here before) now has **Name its terrain** on its row in **Maps for this world**. It opens the guide's Terrain page on that map, the same page and cards as the first import, so the Hex Tagger is no longer the only way back. The button goes once the terrain is named.
- **Auto travel: a far destination is one click, not one day's walk.** The Travel panel has an **Auto** switch for the travelling party's sheet owner or a GM, and the clock bar carries a compact **Auto On / Auto Off** button so the standing mode is visible — and one click away — with the panel closed. With it on, clicking a destination on the hex map walks the party there over as many days as it takes: when the day's movement is spent the party camps, the dawn opens the next day by itself, and the route is picked up again from where the party stands. It stops for an encounter (and carries on when **Resume clock** clears it) and never moves the party while the game is paused. The GM no longer presses Start day every morning, and a player who can move the party can click the destination once Auto is switched on. A player with the party sheet's Owner permission can now switch Auto on or off from either place; a player without it gets the same named refusal as any other party move. A way that is closed does not stop it dead: a refused hex (a river without a boat, a closed pass) is routed round, and a storm or ground that cannot be entered today ends the day in the party's own camp (the camp window opens if rations are short or the storm forbids a chosen activity) while the journey opens each dawn in turn and goes on by itself when the way opens, up to a fortnight; ground with no way to it at all stops the journey with the reason and keeps the saved destination. A notice on every client says what held the walk and for how many days.
- **The GM is told why an automatic journey stopped.** When a player's auto travel stops — an encounter, a camp decision, a pause, a blocked hex, a missing route, or a moved token — the active GMs get a whispered chat notice naming the party, the hex and the reason, instead of the stop being visible only on the player's screen.
- **A stopped automatic journey can be resumed.** The automatic journey's destination is now kept with the travel state, not only in the client that started it. A stop that is not the destination — a keyed location, a scene, a camp decision, or any other interruption — leaves it saved, and the Travel panel's **Resume auto** button routes the party on from where it stands. Arriving, or turning Auto travel off, clears the saved destination; the API adds `overland.setAutoGoal` and `overland.resumeAutoTravel` (1.35.0).
- **API 1.36.0 exposes why a destination is closed.** `overland.travelBlocked({ i, j })` now separates a hex closed only by today's weather (`"weather"`, worth retrying at dawn) from ground that is permanently impassable (`"terrain"`), so a caller can wait only when waiting can help.
- **Automatic camps repeat the last camp's choices, and turn Entertain to someone who needs the luck.** A camp made by the automatic journey runs its tasks and fire without a window, using last night's tasks, stats and fire choice (they are kept until changed); it leaves one short dawn summary in chat instead of a card per roll. It opens the camp window only when the table must decide: rations are short, the chosen fire is torches and fewer than three remain, or a repeated task has no valid target. An **Entertain** aimed at a character whose luck is full turns to the next party member who can still gain it; if nobody can, the camp stops for a decision. Standard mode treats the one luck token as full; Pulp mode uses the new **Pulp luck token max** setting (default 4) in Configure Settings → Shadowdark Enhancer → Overland. The Travel panel's Resting step has **Camp choices**, which opens the setup without rolling so the repeating choices can be changed at any time.
- **NPCs carry gear and coins you can see, and drop them as loot.** The system's NPC sheet has no inventory, so a weapon or potion dropped on an NPC was kept but never shown. The NPC sheet now has an **Inventory** tab for the GM: the gear it carries (change a quantity, open or remove an item) and a gp/sp/cp purse. **Drop as loot** posts all of it as a claimable loot card and empties the tab; the same button sits on the token HUD while the NPC carries anything, and with **Loot drops on combat end** on, every defeated NPC drops what it carries as its own card before its loot table rolls. With Shadowdark Extras' NPC Inventory on, its tab and its purse are used and this one is not added.
- **The party keeps a codex of what it meets on the road.** Every encounter shown to the players — posted to chat, or brought to the table as a battle map — is filed in a new **Encounters Met** journal the players can read whenever they like. One page per region (and one for what was met off the map), newest first: the day and hour, the hex and terrain, and either the creature with its art, how many, and how it was behaving (close, hunting, hostile), or the row's own text for a point of interest. A GM-only post is not filed, so the codex holds only what the table has seen. Entries live on each page's flag and the page's text is rebuilt from them, so it survives an edit and can always be regenerated; a page keeps its latest 300 lines. `game.shadowdarkEnhancer.encounter.openCodex()` opens it (API 1.33.0).
- **The party's mounts and a shared stash members pay for.** Every member now sees the party's mounts on the Party sheet, each with its rider and its load, and the Items tab lists each mount's gear. A rider and their gear take 10 of a mount's slots (Cursed Scroll 2), on the mount sheet and the Party sheet alike. A new **Party stash** setting chooses where the party's slots come from: its own 10 (the default, as before) or slots its members donate, each character's share being a locked *Party stash* item on their sheet and each mount's coming out of its free gear room. Missing roster entries no longer show as cards: the GM gets one note with a button that clears them.
- **Hex Data on the hex a token stands in.** A token hides the bare hex from the pointer — the hover card blanks while one is hovered, and a click whose target is a token is dropped before the hex code sees it — so the party's own standard, which is always standing on the hex the GM is looking at, made that hex unreachable. A GM's token HUD now carries a hex button that opens Hex Data for the cell the token stands in, on any token of a hex map (a monster parked on a keyed hex is the same problem), and only where the window would open at all: a scene with no hex numbering or no records of its own shows no button, so it is never a dead press. Players get no button — the window is the GM's — and the double-click on a token still opens its sheet, so nothing is taken over.
- **Players can dress the party emblem, and the picker offers twice the icons.** The emblem was the GM's alone; it now follows the same rule as the rest of the sheet, so whoever may manage the Party (a GM, and its player owners) can open the picker and pick an icon, a box colour and an icon colour. The set grows from 24 to 48: weapons (battle axe, bow and arrow), magic and lore (magic swirl, spell book, potion, scroll), a rogue's lockpicks, travel (compass, key, hourglass, anchor, horse), beasts (eagle, lion, boar), the grave and the wilds (ghost, sun, moon, mountains, forest, mushroom), a cauldron, a village and a beer horn, each credited in `CREDITS.md`; the grid scrolls after five rows so the popover stays short. A player's pick writes the flag at once, so their own sheet's tile changes, and the active GM's client dresses the Party's portrait and every token from it, because Foundry refuses a player an upload; with no GM connected the map picture follows when a GM next loads the world. `sheetView().emblemEdit` is now true for any viewer who may manage the Party.
- **Points of interest stop repeating, and Hex Data can roll one on demand.** A region's d20 point-of-interest list is a list of one-off places, so finding the same one twice wastes the hex. The module keeps the rows each region's table has already given in a `poiUsed` world setting, and the next find — a travel hit or the new card — draws only from what is left, weighted by the faces each row covers; once all twenty are found the list starts again. Hex Data gains a **Points of interest** card: the table this hex rolls, how many rows are left, a **Roll** that posts the find as a flavour card headed *Points of interest*, and a button that opens the table. Rolling a points-of-interest table straight from the Encounter Roller is still Foundry's own draw and does not use the pool.
- **Hex Data holds its own points-of-interest table, and a plain hex can turn out to be one.** The Points of interest card takes a table dropped on it — or a pasted UUID — saved on the hex the way the arrival table is; with none set it falls back to the region's printed list. A new setting, **Chance a non-keyed hex is a point of interest** (default 5 %, the book's 1-in-20, 0 turns it off), makes entering a hex whose terrain is not a keyed location a chance to find one: the hex's own list or its region's is drawn, through the same no-repeat pool, and posted as the card. Each party rolls it once per hex whatever the outcome, so walking in and out cannot farm the list.
- **Place Tokens drops the whole encounter, and each creature carries its own count.** A row can name more than one creature — "2d4 beastmen close in a circle around 1d4 dwarf soldiers", "The Wandering Merchant flees a group of 2d4 beastmen" — and the button used to drop only the row's first. It now queues every counted group in the order the row names it, plus the creature the card names where the row gave it no dice, one click per token and Esc ending the rest (Mountain: 3 beastmen, then 4 soldiers; Jungle: the Merchant, then 3 beastmen). A creature with no dice of its own that the card does not name — a captive troll, an absent overlord — stays off the map. The card's count also comes from the dice that sit before the creature now, never from the row's first roll: the Wandering Merchant showed ×4 because the beastmen's 2d4 followed him, and shows ×1.
- **Hex Data can correct a hex's region and list the adventures that belong to it.** A **Region** list under Terrain offers **(as read off the map)**, every region the map already names, and **other…** for a new one; **Save cell** writes the choice as the map's own region correction, on the scene that carries the region scan, so the header, the hover, the Regions picture and a wandering check all agree, and an untouched list writes nothing. The **Quests here** card gains **New quest**, which makes a Hidden quest already tied to this hex and opens the Quest Log on it, and its open button now opens the Quest Log rather than the journal entry. A new **Adventures** card links an Adventure document from any compendium (the module's own *Shadowdark Enhancer — Adventures* or another pack), lists it on the hex, and opens Foundry's import sheet; links save with **Save cell** and are the GM's alone. See [Hex Maps](docs/wiki/Hex-Maps.md).
- **The clock bar counts the party's torches and rations.** Two numbers sit beside the day's movement counter, a flame for fresh torches and a drumstick for rations, and total the stacks the party has: its own item sheet, every member's pack and every mount's, so the week of food left on the mule is counted. Both use the tests camping spends by (a Basic item named Ration/Rations, and an unlit, unspent, non-magical torch), so the readout and the camp's "3 torches" stay in step; a lit or burnt-out torch is not stock and is not counted. Hovering either number names the total, and a party with none shows 0 rather than hiding, which is the glance the readout is for.
- **Automatic foraging can be turned off.** Overland's first move of a day at a normal pace rolls every member's forage for them, with no one asked; the new **Automatic foraging** switch in Configure Settings → Shadowdark Enhancer → Overland stops that, so each member forages only when they press **Forage** in the Travel panel's Traveling step. The step's line says which of the two is in force, and a world that never touches the switch keeps the old behaviour.
- **Quest steps can have sub-steps, be secret, and be shown one at a time (API 1.32.0).** Press the small arrow on a step to add a sub-step under it, and the eye to make a step secret, hidden from players until you reveal it (a secret step hides its sub-steps too, and the box beside the **+** creates a step already secret). A new **Players see** choice shows only the next step. Players never get secret steps in the window, the journal page or the API. Reload open GM tabs after updating, so an old tab does not drop the new fields.
- **A quest can name who gave it and list rewards the log does not pay, and its rewards take silver and copper.** Drag an NPC onto **Given by** in the Quest Log to show their name and portrait to players, and type **Other rewards** such as free lodging: players see them with the rewards, nothing is paid for them, and the completion confirmation lists them as a reminder. The rewards row gains **Silver each** and **Copper each** beside Gold. Reload open GM tabs after updating.
- **Quests can have dates: appears on, a deadline, and fail at the deadline (API 1.32.0).** Open **When** in the Quest Log's quest editor: a Hidden quest appears on its **Appears on** day, and a **Deadline** shows players a Due line and, once its day is over, an Overdue chip. Tick **Fail the quest at the deadline** and the quest moves to Failed once, by itself. The world clock acts at midnight and when the world loads, never while you type a date. Reload open GM tabs after updating.
- **Players are told when a quest changes.** A player sees a pop-up when a quest appears, starts, is completed or failed, or gets a step ticked or shown (several at once become "Several quests were updated"), and the chat gets one line when a quest goes from Available or Active to Completed or Failed, with the due date when the deadline had passed. GMs get the chat line only, and a Hidden quest moved to Failed posts nothing.
- **Players can ask to take on a quest.** A quest in **Available** shows players an **Accept quest** link, in the Quest Log and in the Party sheet's Quests tab. Pressing it sends the request to the GM, who sees "{player} wants to take on {quest}. Approve?": **Approve** moves the quest to Active, and **Not now** whispers the player that the GM isn't ready. After Not now (or closing the prompt) the quest stays Available, and a second press for a quest already being asked about is ignored. Reload open GM tabs after updating.
- **Giving rumors drafts a Hidden quest for each one.** Every rumor you give also lands in the Quest Log as a **Hidden** quest, which only you can see: its text is the quest's description and it links back to the rumor's page, so the rumors the party hears are a ready list of jobs to offer. Move one to **Available** to show it to your players. A rumor about a trouble drafts through the Trouble tracker, so completing that quest still resolves the trouble. **From rumors**, a new button in the Quest Log's header, drafts the same quests for rumors given earlier, and leaves a rumor alone whose quest you deleted; when every rumor already has a quest, it takes you to the Hidden tab while one of them is still Hidden, and otherwise only says so. A rumor's button opens its quest in the Quest Log; with the setting off, **Promote to quest** still makes an Available quest at once. A new setting, **Draft a quest for each rumor given** (on by default), turns the drafting off.
- **Five more weather looks in Scene Configuration.** Foundry's Weather Effect list on Scene Configuration's Basics tab had six effects. It now also offers Drizzle, Mist, Heavy Fog, Sleet and Dust Storm on every scene, built on Foundry's own rain, fog and snow shaders, so no other module is needed. They are for you to pick: Overland still chooses only the rain storm, the blizzard and the falling leaves, and leaves a look you chose alone. The per-device **Show weather effects** switch turns them off like any other.
- **A scene can show the party's weather without being darkened.** Scene Configuration's Environment tab has a second choice beside Follows the sky: **Shows the party's weather** (Default, Yes, No). A town, a tavern yard or a dungeon set to Yes shows the rain storm, blizzard or falling leaves of the weather the party is travelling in, and takes them away when the weather passes, while its darkness stays yours; a hex map can be set to No to keep its sun and moon but show no weather. Default does what Follows the sky does, so every scene you have already set up behaves as before. Overland still leaves a weather effect you chose on the scene alone.
- **A weather button on the clock bar.** A cloud on the left of the bar, shown to everyone, turns the weather drawing off and on for the device you are on, so a player on a slow machine no longer has to dig for **Show weather effects** in Module Settings. It is the same switch: change it in either place and the other follows. While the weather is off the button is lit and the cloud is bare; the scene keeps its weather and everyone else still sees it.
- **Origins has a dice button on Alignment, Background and Deity.** Each section header in the Character Builder's Origins tab rolls just that one pick, so you can re-roll a background without losing the alignment or deity you chose. The footer **Random** still rolls all three. The buttons are hidden when you edit an existing character, and the Deity roller is greyed out when your class fixes the deity.
- **Show camp picture covers the map with the party's camp.** A GM button in the Camping window (and the Party sheet's copy) puts a full-screen picture of the camp for the party's terrain over the map for every player; the same button then reads **Hide camp picture** and takes it down. It also goes when that camp ends or is cancelled, and when you bring the table to a battle map. A camp never puts it up by itself. See [Camping](docs/wiki/Camping.md#camp-picture).

### Changed

- **Portrait and token pick each other.** In the character builder, choosing a portrait that has a matching token fills in the token too, and the other way round, even when the other slot already had art. It works from the gallery and from the file browser.
- **The Crawl Bar's Importer always opens the quick guide.** After the first import it used to open the hub; the hub is now the guide's **Advanced importer** link, and maps stay in the *Adventures* compendium until you load them.
- **Continue is now Resume clock, and it asks before it clears an encounter.** The button ended the encounter and let the clock run to the end of the move or through the night; “Continue” said neither, and a mis-click lost the encounter, its panel and the only chance the players had to see it. It is **Resume clock** everywhere now (the crawl bar, the Travel panel, the Encounter panel and its strip), the panel's **Battle map** (or **Post to chat** for a point of interest) is the leading button while an encounter is unshown, and pressing Resume clock with an encounter waiting opens a confirmation that names it and says what the clock does next — finish the move, or the night through to dawn — with **Keep the encounter** as the default. A player who is not a GM can no longer clear a held encounter from the bar. A camp window whose night is stopped now says so, names the creature and its hour, and turns its **Pass night** into **Resume clock**.
- **The route preview is a compact card, and a long route is a line rather than a row of cost badges.** Short routes still label every hex's cost; a route over eight hexes labels only the destination with its total, so seventeen hexes no longer draw seventeen black circles. The card shows the hexes and miles, the points, hours and a rough day count (today's remaining points first, then the day's budget), and what is left today; Shift-click and Auto are one small hint line instead of sentences.
- **Show tags paints the map in the legend's own colours.** The terrain colours were the module's own, so a tagged print never looked like the colour map. The fourteen terrains of the printed legend now use its swatches (sampled from the Western Reaches colour map), and on a black-and-white print with no Tiles the colours are blended into the print — the paper takes the colour, the ink stays black — so **Show tags** reads like the colour edition and a wrong tag stands out. A scene with Tiles, or a baked map, keeps the see-through wash. The hex brush's tiles use the same colours, with a dark icon on the pale ones so it can still be read.
- **The import wizard leaves a clean world by default, and you pick the maps that load now.** The Ready page lists every picked map — an adventure's or a book's hex map — grouped by book, and none is ticked: only the maps you tick are built into this world, and the rest wait in the Adventures compendium until you open one and press Import. Hex maps are built like the rest of the adventures — a numbered scene and the key-location journals its pins open — and packed when left in the compendium, with their world copies taken away. The wizard no longer runs the Terrain page at all: naming a map's printed terrain, most of all the Western Reaches A0's, is done after the map is imported and run, from the Hex Tagger (whose **Make this map playable** button does the numbering, copies and pins in one pass).
- **The party stands on the map as a standard, not a filled hexagon.** A hex map's party marker was the emblem tile — a flat-topped hex filling the whole cell — so it hid the ground it stood on and read as a badge rather than a party. The token now wears a standard: a pennant on a pole, planted on a stone base, the cloth in the party's emblem colour with the emblem's own icon on it, drawn at 85 % of the cell with the map showing all round, lifted inside its picture so the pole and base sit centred. Its footprint is still the one hex that travel and the fog count, the portrait in the Party sheet stays the emblem tile, and both pictures are generated and uploaded the way the tile always was (one file per emblem, so nothing is stale). A party token dressed by an older version re-dresses itself the next time travel starts.
- **The instruction paragraph at the top of Hex Data is gone.** The window opens on the Terrain, Region and Keyed location title fields; the rules it stated are carried by the controls themselves.
- **The clock bar is shorter, with the day's movement counter beside the clock's tools.** The counter ("2/4", where the party travels and how much of the day is left) sat on the right of the bar with the party's buttons, and the two sides of the bar each held a 244 px floor, so the bar was as wide as its widest side twice over. The counter now sits at the far left of the bar with the party's torches and rations beside it, the floor is gone and the gap between the sides and the date is 16 px instead of 32: a travelling day's bar drops from about 810 px to about 640 px with the same content, the date stays centred, and the held encounter, Start travel and boat states keep their own widths. The month button has moved off the bar onto the season plate, between the season and today's weather, where the date is read.
- **The clock's sky dial is smaller and its season bar is a flared plate with a white border.** The dial drew at its full 400 px, which covered the map for a readout; it now draws at 0.7 of its geometry (`DIAL.scale`, 280 px) while keeping its 400 × 198 units, so every ring, tick and label shrinks together and the region name stays readable. The strip that said "Winter · Fair" was a rectangle standing on the dial with a rule across the join; it is now a trapezoid 25 % wider than the dial's white rim (341 px along its bottom edge) and flared 10 px wider again at the top, with its own closed border in the rim's line (1.4 px), so it reads as a plate laid on the instrument. The border, the fill and the season hatch come from the module's tokens and the plate's SVG, so the shape follows the dial's size from `plateSize()`; the season, today's weather and the next-season tooltip are unchanged.
- **A marching party is a free crawl in the Crawl Strip, and the strip shows its marching order.** While a party's Marching order switch is on, its leader and at least one follower are on the scene and there is no combat, one person is moving everyone, so there is nothing to count: no movement pill, no initiative dice or turn arrows, no out-of-turn lock, and the followers' automatic steps are not charged to them. The 3x3 marching order appears beside the PARTY plate as the marker: click a portrait to make them lead, drag one to rearrange, no trip to the Party sheet. A march switch under PARTY turns Marching order on and off from the strip, for whoever may manage the party. The leader's card has a gold outline and a flag. Next Round stays, and combat brings feet and initiative back. The "Free movement crawl" setting is unchanged and still turns this off-and-on for every crawl.
- **Marching order works with just the characters' tokens on the scene.** It used to follow the leader only after Place / Recall had put the party out round a party token, and the Party sheet warned "This scene has no party token. Drag the party from the Actors list onto the scene first" until you did. Put the characters on the scene by hand, drag the leader, and the others take their places; no party token is needed or made, and the warning is gone. Place / Recall still works from the party's token and says so on its tooltip when the scene has none. Marching order is on by default and the switch on the Party sheet turns it off; a party that already had it switched off keeps that.

### Fixed

- **A character added to the party after the camp was set up joins that camp.** The camp kept the list of PCs it was built with, so a player character added to the Party sheet mid-day never appeared in the camp rows — no task, no roll, and not counted for rations — until the camp was cancelled and set up again. While a camp is still being set up it now follows the party's roster: the Party sheet's camp rows and the camp window list every current character, and the night resolves for all of them. A character removed from the party, or deleted, drops out the same way. Nothing has to be run for it: the rows follow the roster as soon as the sheet redraws.
- **Resume clock and the game's pause.** Pressing **Resume clock** while the table was paused did nothing but repeat "The game is paused. Unpause before the clock moves." on every click, and it cleared only the GM's own pause (Foundry v14 needs `{ broadcast: true }`), so players kept their pause screen. A GM's Resume clock now unpauses the whole table first, then resumes the held encounter and lets the clock catch up; a player sees one notice naming the GM as the one who must unpause, and repeated identical bar warnings within a second and a half are collapsed. Making camp, an automatic camp and the automatic journey's dawns refuse or wait while the game is paused, so time no longer moves before anyone unpauses; the journey keeps its saved goal and carries on after unpause. The encounter pause uses the explicit option instead of the deprecated legacy boolean. The clock bar's manual time control is unchanged.
- **A storm's hunting ban is enforced and explained.** The GM Guide makes foraging and hunting impossible in a storm in a harsh climate. The camp now disables **Hunt**, says why, and stops an automatic camp that had Hunt saved so the party can pick another activity; the automatic first-move forage warns every client once when the storm refuses it.
- **Only a party-sheet owner may move the party.** A player with token ownership but no Owner permission on the Party actor is refused when dragging the travel token, starting or resuming automatic travel, starting its day, setting a destination, or camping. The refusal names the user: “<name> is not the owner of the party sheet.” Grant both permissions when a player should run the party.
- **A new camp no longer inherits an earlier camp's unfed record.** A travel day can hold more than one camp — an automatic camp, then a stopped or planned one — and nutrition is recorded per day. A finished **unfed** record from the earlier camp made the newer camp show 0 rations and the CON-damage warning even when the Party sheet had rations, because the preview and feed treated any record for that day as final. A record now settles only its own camp, or a meal that already fed the eater; a newer camp recomputes the plan from the rations the party has now and feeds, and the stale shortage warning is cleared. This is what produced the two Horse warnings while the Party sheet held nine rations.
- **The session recap counts damage by itself.** Damage dealt, damage taken and kills on the recap's Combat tab only filled in with the Damage Log module installed, and the tab said so. The recap now reads every hit point loss directly: the character who last rolled damage (or whose turn it is) is credited with the damage and with the kill when the target drops to 0, and a player character's own losses count as damage taken. Damage soaked by temp HP counts; healing, and HP rewritten by a monster level change or a re-rolled HP, do not. The Damage Log notice is gone, and Damage Log is no longer needed.
- **Two console messages on a fresh install are gone.** Building an adventure map no longer logs Foundry v14's `CONST.WALL_SENSE_TYPES is deprecated` warning; the walls use `CONST.EDGE_SENSE_TYPES` and come out the same. Scanning token art no longer asks for a `token-mapping.json` the Player's Handbook module never ships, so the 404 for it is gone; its tokens still use the dynamic ring from their subject pictures.
- **Setup no longer leaves empty folders in the sidebar.** With adventures kept in the compendium, the wizard filed each one's journal, scene and creatures into a folder for its book, then took them out of the world into the Adventures pack, so the Journal, Scenes and Actors tabs ended up with one empty folder per book. The wizard now removes the book folders it made that are left empty when its run ends; a folder holding anything, a folder inside another, one of yours, or one an earlier setup made is never touched. A book's folder now always has the same id, so importing two adventures of one book back still puts them in one folder.
- **A GM Guide row that prints a creature the book's way now links to its bestiary entry.** The system files variants inverted — "Frog, Giant", "Hag, Sea" — while the encounter grids print them in natural order ("gt. frog", "giant frogs", "sea hag"), and the linker matched the compendium spelling only. A row like that linked nothing, so the draw treated it as text: the clock's Encounter panel showed no creature, no distance, activity or reaction, and `[[/r 1d4]]` as its own source. The monster index now carries the natural order of every two-part inverted name, the books' "gt." is read as Giant before matching ("gt. spider" reaches Spider, Giant rather than the plain Spider), the plural the row prints is matched whatever its ending ("mummies", "wolves", "dwarves", "pegasi", "leeches", "mastiffs"), and a row that is only a creature's name links the variant the bestiary files it under ("Cubi" to Devil, Cubi; "cobra" to Snake, Cobra). The spellings the books print that the bestiary names differently sit in one small name table — `willowisp`, `faerie`, `piranha swarm`, `grey ooze`, `mushroom folk`, `beastmen`, `Librarians` — each resolving only against a creature the world already has. Tables imported before this keep their old rows: re-link them with `game.shadowdarkEnhancer.tables.relinkAll()`.
- **A row's own dice show as dice in the held encounter.** The panel and the flavour chat card printed a text row's `[[/r 1d4]]` source verbatim, so a row that names no creature read as markup rather than a roll. The draw now enriches the row's text (the Encounter Roller's result card already did), and both the panel and the card fall back to the plain text where enrichment fails.
- **A random encounter on Overland travel pauses the game.** A travel check that hit stopped the clock and held what it drew for the GMs' Encounter panel, but Foundry itself stayed unpaused, so the table could keep acting while the GM read it. The hit now pauses the game too, under the same **Pause game on encounter** setting the crawl's check has always used: a miss, or the setting off, pauses nothing. With the clock bar off, the check still posts to chat, pauses and opens the roller as it always has.
- **The Journals sidebar no longer fills with blank "Disclosed hex records" entries on hex maps.** They were never reading material: each one is the data carrier a player's client reads to draw fog and the hex explorer, and it holds no pages, so opening one showed an empty journal. They are now hidden from the sidebar for GM and players alike, a scene whose folder held nothing else no longer leaves an empty "Hex records" folder behind, a scene with nothing disclosed no longer gets one in the first place, and deleting a scene deletes its carrier with it. The private GM records behind them are unchanged.
- **The party token keeps its emblem when Foundry has logged the browser out.** The emblem picture is a world file, and Foundry's upload route refuses a browser whose one-day session has run out (the page keeps working, so the log-out is easy to miss) with "User [] does not have permission to upload files."; the token then kept the stock black-and-white hex. An emblem whose picture is already in the world is now used as it stands with no upload, an upload that is still refused says so and points at the reload that clears a logged-out browser rather than naming it as the cause, and the party's picture and every token of it are reconciled once the world is ready, so a flag written during the outage no longer stays stale.
- **Place lets you put each member where you want them.** It used to drop the whole party in formation round the party token with no say in the matter. Pressing Place now names each member who is not out yet and you click the map for each; the token lands on that square and Escape keeps whoever you have placed. Members already on the scene stay where they are and join the march. Shift-click Place for the old automatic placement round the party token, which the token's HUD entry still does. With the party out the button is Recall, as before.
- **Place / Recall works on the floor you are looking at.** On a scene with several levels it used the first Party token on the scene, so with the party token on Floor 2 and you viewing Floor 1 every press placed and recalled the characters on Floor 2, where nothing visible happened, and dragging the party onto Floor 1 changed nothing. It now uses the Party token on the level you are viewing; with none there the button is greyed out and says so.

## [0.19.0] — 2026-10-14

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.

- **Hex Data shows the real tile on every hex, large, and can change it before a bake.** The header picture is 140 px with the hex filling it and the text beside it, and it is looked up for every hex (the bake's sprite, the tile the painted map draws, the saved deal, a painted copy of the map, the manifest), not just keyed ones. A **Tile** card on a numbered hex of a painted map has **Another tile** (a fresh draw, never a twin of its neighbours) and **Choose tile** (the terrain's tiles as pictures, with a **Tiles for** list to browse other terrains). It needs Shadowdark Extras 6.18.0 or later (`hex.getTilePool` and the `tile` repaint field, shadowdark-extras#228) and writes to the painted map; a baked scene shows the change when baked again.
- **Bake map, from Hex Data, with no console.** The Tile card has a **Bake map** button that bakes the painted map into a new scene for play: ground under the keyed hexes, the bake, the ground taken away again whatever happened, a named scene and an offer to make it active. It needs Shadowdark Extras 6.18.0 or later (`hex.bakeMap`, shadowdark-extras#228) and the browser tab you press it in (the bake uses that computer's graphics); it warns first when the scene it stands in for has recorded hexes or tokens, which a new bake does not carry. Change the tiles you want first, then bake once: a baked scene draws no Tiles, so a change made afterwards waits for the next bake.
- **A battle map without rolling an encounter.** Battle maps could only be reached from a rolled creature (the Encounter panel, the posted card, the Encounter Roller). **Tools > At the table > Battle map** now opens the map picker and puts the party alone on the chosen map, where it stands; you add the foes yourself. The battle then runs like any other: Bring the table, Change map and Return to travel are on the Crawl Bar's battle item, and Keep this battle saves the copy under the map's name.
- **Carousing runs the Western Reaches and Cursed Scroll #6 rules: benefits and mishaps.** The Carousing tab used to roll only the Core rulebook's one-line outcome, so the expanded rules in those books (a d8 outcome that sends you to a d100 Benefit table and a d100 Mishap table) were not reachable at all: Extras' own expanded Carousing is off whenever the Enhancer is installed. Pick the Western Reaches or Cursed Scroll #6 rules in the setup and the Event, Benefit and Mishap tables of that book are used with them. Each character rolls d8 plus the tier, holiday and renown bonuses, reads the matrix row (mishaps, benefits, % modifier, XP), then rolls a d100 for each benefit and mishap it lists, shifted by the row's % modifier and kept between 1 and 100. A row that says to re-roll as a mishap or as a benefit rolls on the other table. The row's XP, and any plain XP, Luck or signed renown a result states, are awarded once; everything else stays in the saved result for you. A holiday's extra benefit, extra mishap, benefit bonus and advantage apply; its chance events stay manual. The results show as Benefit and Mishap lines in the tab, the history and the Session Recap. The two d100 tables must cover 1 to 100, or the outing is refused before anyone pays. `docs/wiki/Carousing.md` and `docs/API.md` have the rules.
- **The hex hover card and the Hex Data window name the hex's region (#496).** The GM's hover card gets a line after the terrain and the Hex Data header a Region entry beside Terrain, read from the same answer the Show regions overlay and the encounter roll use, so a hex shows no region exactly where the roll finds none. A region taken from the nearest keyed hex, not a printed border, reads "(estimated)". Nothing shows without a scan or seeds, for an unnumbered hex, or to players; a region fix or a changed crawl entry updates both without a reload.
- **Hex Data takes links by drag-and-drop, shares them with players, and rolls a table when the party arrives (#499).** The Links section accepts a journal entry, journal page or roll table dropped from the sidebar and fills the name and UUID for you (the UUID box stays for pasting); every row gains an open button and an **Also give players Observer access** tick. Save applies the tick by raising the linked document's own ownership to at least Observer — raising only its own default and its inheriting entries, never lowering a per-user restriction on it (a player who owns the journal through their own entry sees a page that inherits at Observer once it is shared), and for a journal page raising the page, not its journal, so the journal's other pages stay private — and refuses the module's private hex records. A share that did not take (a compendium copy, a vetoed update) is reported. A link that is disclosed while players cannot open it says so under the row, and a player's click on one they cannot open is answered with a notice instead of nothing happening. A new **Rolls when the party arrives** card sets the per-hex roll table, its chance and first-entry-only — the fields a committed party entry already reads.
- **Hex Data shows the keyed location's own art, and can send it to the players.** The header's stock hexagon is replaced by the picture the hex wears — a baked map's own sprite for that offset, else the Western Reaches tile for its number (or the manifest you loaded) — and pressing it opens Foundry's image pop-out, whose share action shows it on your players' clients. A hex with no picture keeps the hexagon, and a picture whose file is gone (Extras uninstalled) is simply not offered: no broken image, no error and nothing written. The tagger's Tile art lookup is now one shared resolver, so both windows read the same art.
- **A map baked in Extras still draws with Extras off (API 1.31.0).** A bake has no Tiles: its ground is a pyramid of image pieces in the world's folder and its keyed locations are sprites, both described by flags Extras leaves on the scene. The Enhancer now draws them itself: the smallest picture stays under everything, the pieces on screen load at the level the zoom needs, and each keyed sprite appears when your fog discloses its hex, with a pulse and a notice that the party found something. An Extras that draws baked maps keeps the scene, so nothing is drawn twice. `owns("hex.baked", scene)` says whether a scene carries a bake. The sprites' pictures are Extras' own assets, so they draw while Extras is installed, even switched off, and not once its folder is deleted.
- **Plain ground under keyed hexes, so a bake has no hole where a hidden location stands.** `hexMaps.fillKeyedGround(scene)` puts one plain terrain Tile in each keyed hex of a painted map, wearing the picture its nearest same-terrain neighbour wears; `hexMaps.removeKeyedGround(scene)` takes exactly those Tiles away again. GM only; `dryRun` plans and writes nothing.
- **Hex fog tells other modules when it redraws (API 1.30.0, #490).** Shadowdark Extras' baked map draws each keyed location as a sprite and, on a scene the Enhancer owns, had nothing to ask whether the party has been there, so it showed every sprite to players from the first turn while the location notes stayed hidden. `Hooks.callAll("shadowdark-enhancer.hexFogChanged", { sceneId })` now fires on every client once per redraw of the viewed scene, after the overlay is rebuilt, and also on a pass where the Enhancer stands down (fog switched off, or the GM's veil hidden). A consumer asks `api.hexMaps.fog.disclosed(scene, { i, j }, "location")`, the same test the keyed notes use. Shadowdark Extras 6.18.0 listens for it, so a baked map's keyed sprites follow this fog on a scene the Enhancer owns; an older Extras is unchanged. `docs/API.md` has the contract.
- **The base system's mounts can be made into Mounts.** The Shadowdark bestiary's Horse, Camel, Elephant, Griffon, Hippogriff, Moose, Pegasus and Worg are plain NPCs, so none of them could be ridden on the map, seated on the Riders tab or fed at camp, and the Mounts list in the Importer Hub did not offer them. It now lists all eight; Import copies the system's own creature (stats, attacks, art, token) into your Mounts folder as a Mount, with no book or PDF needed. Import everything includes them.
- **The Hex Data header says what a hex costs to enter (#501).** A "To enter" stat beside Terrain reads the Rules data terrain table for the hex's ground, from the hex scene's own ruleset: Normal, Difficult or Impassable with its cost of hexes, the number Overland charges to enter that hex from the same base terrain table; the stat reads that table only, so weather, storms, paths and boats can change what travel actually charges. A keyed location or a settlement is tagged with what stands on it, not its ground, so it takes the ground its book row names, as travel does. With no rules imported, or no row for the ground, the stat is blank; it never guesses a cost and raises no notice. A terrain with a type and no cost of its own costs what its type does, as everywhere else.

### Changed

- **Carousing benefits and mishaps show the d100 behind them.** Each line in the Carousing tab now ends with the die and the row's modifier, for example "d100: 6 - 20 = 1", so a result read at the bottom of the table (the modifier is added to the d100 and kept between 1 and 100) is not mistaken for a small die.
- **The wait between carousing outings counts game days, and the GM can allow an outing inside it.** The 14-day wait was 14 real days on the computer's clock, so moving the in-game calendar ahead never ended it. It is now 14 days of the game calendar, measured from the world time the character's last outing was paid at; an outing saved before this change has no game time and no wait. The Carousing tab names who is inside the wait ("Days since the last outing: 6 of 14") and shows a warning, and the GM gets an "Allow it for this outing" switch beside it that lets the outing go ahead once; Start still refuses without it. API: `carousing.request(partyUuid, "cooldown", { value })`, GM only, setup only.
- **A keyed location or a settlement on lava is priced as difficult, not impassable.** Since #501 travel charges such a hex by the ground its book row names, and a location standing on lava (impassable on foot and by boat) could not be entered at all, though it is a place with a keyed page and sometimes a town. A location whose ground is lava now costs the Terrain types table's difficult cost on every travel method (2 by default, the world's own number when the table is customised, and never more than the rules' own cost for lava), and the Hex Data "To enter" stat shows Difficult with it. Travel and the stat read one helper, so they cannot drift. Everything else is as it was: an ordinary lava hex is still impassable, a location on arctic sea, ocean or lake is unchanged (impassable on foot, its boat cost by boat), a storm still raises ground to difficult, a storm in a harsh climate still blocks every hex, and the encounter check keeps reading the lava column. No saved state changes.
- **Travel charges a keyed location or a settlement by the ground it stands on (#501).** A hex tagged with what sits on it (a keyed location, village, town, city or city state) has no row in the terrain table, so travel took one hex for it whatever the land under it was. It now takes the ground its book row names ("Swamp", "Mountain"...), with the row's coast, river or path, the way an encounter check already reads it: a tower on a swamp costs what a swamp does, and a road through a keyed hex still costs 1 from path to path. The GM's route preview, the pathfinder and the token's move all use the one price, and the Hex Data window's "To enter" stat shows that same number again. The rows come from the book the travel scene was made from and no other: books number their hexes from the same range, so a hex 0102 of one book is never priced by another book's 0102, and a map that is not made from a known print (a homebrew map, even when the world holds exactly one print) keeps pricing as before. A keyed hex whose row names no ground, or rules that do not know the terrain, still cost 1, so missing data never stops travel. Only the GM's client reads the ground: the journals pack is GM-only and its rows say what lies under places the party has not found, so a player's route preview, pathfinder and pre-move check price a keyed or settlement hex as one hex, and a move the day cannot pay for at the GM's price is sent back with nothing spent. The ground is read ahead of the first move, and again after a crawl entry or region fix changes only when the next move needs it (the old map keeps serving previews meanwhile), so a burst of journal writes costs at most one read and nobody moving costs none. A move that arrives while the ground is being read waits in the GM's queue, so moves are charged in the order they came. No saved state changes: only moves made from now on are priced this way, and a day already partly spent keeps what it spent.
- **The Carousing setup asks which rulebook, not which tables, and says what each settlement lets the party spend.** The GM setup used to show four dropdowns (Event tiers, Outcomes, Benefits, Mishaps), each a list of every RollTable in the world and every compendium, for tables the Enhancer imported itself. It now asks one question, "Carousing rules", listing only the books whose carousing tables you imported (Core Rulebook, Western Reaches, Cursed Scroll #6), and asks nothing when only one is imported. Picking a book brings its event, benefit and mishap tables; with nothing picked, the first imported book is used (Core no longer has to be imported). A world that already saved tables of its own keeps them, shown as "Your own tables". The settlement dropdown reads "Village, up to 300 gp", "City-state, no limit" or "limit not set" from the Rules Data carousing limits, and a tier above the chosen settlement's limit is greyed out in the tier list instead of refusing at Start. `carousing.configure` still takes table UUIDs, and now clears the event, benefit and mishap tables when the outcome table changes.
- **A renown change stated with "if" stays with the GM.** A result such as "+1 renown if the bell rings" is conditional, so carousing no longer applies it as an unconditional award; "-3 renown" and "gain 2 renown" are applied as before.
- **The GM's Player view hides the pins a player would not see.** With Player view on, a keyed pin follows the same disclosure a player's does; with it off the GM still sees every pin.
- **The Mount and Warband sheets take the Shadowdark NPC sheet's layout and, with Shadowdark Extras' NPC player theme on, its look.** Hit points run across the top, Armor class and Level sit side by side, and Stats, Movement and Alignment run across, as on the system's own NPC sheet; each ability is one cell with its label left and its value right, and a Mount's modifier sits small after its score. When Extras' NPC player theme setting is on, these sheets wear the same classes it puts on the system's NPC sheet, so its borders and colours reach them. An attack's d20 icon shows on hover only, as on the system's sheet, and the Dark adapted heading follows the sheet's text colour instead of a fixed dark one.
- **The battle map's status and fold control moved to the Crawl Bar.** While a battle was staged or live, a slim bar
  reading "Battle map | Live" drew in the clock's top slot and held the Crawl Strip 48 px down under it, so the top of the
  canvas read as two stacked strips on the battle's own scene and in its combat. The battle now has one item on the Crawl
  Bar, right before Tools, in every mode and in the combat row: its name and stage (Staged or Live) and the control that
  folds its panel, which opens upward from it like Tools and holds the same controls as before (who you are fighting, the
  readout, Bring the table, Change map, Return to travel with Keep this battle). The clock bar no longer carries a
  battle key, the top slot is the clock's alone, and the Crawl Strip sits at the top of the canvas on the battle's scene
  and in its combat. Players see no change.

### Fixed

- **A finished carousing outing no longer shows a "Resume / retry recap" button that does nothing.** Beside "Open a new outing" it re-sent the recap and changed nothing you could see. It now shows only while an outing is unfinished or its recap never went out.
- **`hexMaps.importDetails()` no longer writes another book's region names onto a scene.** The hand-off names a scene's hexes from the region scan it finds (the target's own, else the world's one scanned scene), which is right for the Extras scene built from that print and wrong when the target itself is made from a different book's print: a Cursed Scroll scene in a world cut down to one Western Reaches scan was given every Western Reaches region name by hex number. When the target scene resolves a print (its `hexMapId`, else a painted copy's tagged bounds) of a different book than the scan, no zones are written and the result carries `zonesSkipped: { target, scan }`, the two books' folders. A target that resolves no print, or the same book, behaves as before, and a scan named with `{ regionScene }` is the GM's own choice and is used as given.
- **The tagger's "(every crawl)" no longer merges different books.** The hex-key picker listed only the map's own book when the scene carried a `hexMapId`, but a painted copy found only by its tagged bounds, and a scene no print claims in a world with several books, got every book's crawls merged by hex number (each book numbers its hexes from 0001), so the keyed sheet, the terrain answers, the Pin keyed hexes pass and the scan's region names could take another book's row. The picker now uses the same book the rest of the module does (`hexMapId`, else the painted copy's tagged bounds). On a scene no book claims where the crawls span several books, **(every crawl)** is not offered or chosen for you; picking one crawl yourself is still honoured. A one-book world is unchanged.
- **Recruiting takes the party's settlement from the map's own book.** The settlement of the hex the party stands in was found among the keyed rows of every crawl entry in the world, first row per number winning, and the printed books all number their hexes from 0001, so on a Cursed Scroll map the party's hex 0102 could be taken for a Western Reaches city and be given its recruiting limit. It now reads only the rows of the book the viewed scene was made from (its print by `hexMapId`, else a painted copy's tagged bounds). A scene no print claims names no settlement from the map, so the Settlement choice in Downtime (or no limit, while none is chosen) applies as before.
- **A hex's region, and the encounter zone column a check rolls, come from the map's own book.** The seeds every region answer is made from (which keyed hex names which region) merged the keyed rows of every book in the world and took the first row per hex number, but every printed book numbers its hexes from 0001, so a Cursed Scroll map's hex 0102 was named by the Western Reaches region of its hex 0102, a different place ("The Last Sea" on a Cursed Scroll 1 map), and the check rolled that region's encounter column. The region names, the nearest-keyed-hex fallback, the Show regions overlay and `hexMaps.regions()`, `regionOf()` and `regionSeeds()` now read only the rows of the book the scene was made from (its print by `hexMapId`, else a painted copy's tagged bounds), as the ground under keyed hexes already does. A scene no print claims has no region names and no nearest region, and its encounter checks use the terrain's table; a Cursed Scroll map shows no region names until its own book's keyed locations are imported. A GM's own region fix still wins everywhere. `hexMaps.regionSeeds()` takes an optional `{ scene }`. `hexMaps.importDetails()` is covered in its own entry below.
- **The bake's ground under a keyed hex is read from the map's own book.** `hexMaps.fillKeyedGround` merged the keyed rows of every book in the world and took the first row per hex number, but the printed books all number their hexes from 0001, so a keyed hex 0102 of one book could be given another book's ground (a mountain under a swamp tower). It now reads the rows of the scene's own book only, as travel and the encounter check already do; a scene no print claims, or whose book has no crawl imported, infers the ground from its neighbours' majority terrain. The result also names the book it read as `book`. Tiles already laid by an earlier fill with the wrong terrain are not touched (a fill never changes a Tile): run `removeKeyedGround` and fill again to correct them.
- **An encounter check no longer takes another book's ground for a keyed hex.** The ground under a keyed or settlement hex was merged from every crawl entry in the journals pack, first row per number winning, and the Cursed Scrolls and the Western Reaches all number their hexes from the same range, so on one book's map a keyed hex could be read as another book's row. It now comes from the rows of the book the map was made from (its print), the way hex names already do; a map that is not made from a known print has no ground, so a checked hex there reads as its own tag.
- **Hovering a keyed hex shows the location's name, not "keyed_location".** The hover's second line was the terrain tag word (keyed_location, village, town), because a keyed hex is tagged with what sits on it. It now names the location: the title the GM typed, else the pinned journal page, else the keyed row of the scene's own book, so a scene with no pins still has names. That book is found from the map id the import wizard stamps on a scene it made from a book, so a painted or baked copy without that id names a keyed hex only from its pins or notes; another book's row is never used. The GM always sees it, marked "(not found yet)" until the viewed party finds the location; with Player view on, or as a player, the name appears only once it is found and an unfound location never prints a tag word. Players read the name from the copy the GM publishes for them, so it appears there the next time that is published (a reveal, a tag edit or a roster change). Other hexes are unchanged.
- **Hex Data listed a keyed hex's journal page only when a map pin pointed at it.** A world that had the book imported but had not run the one-time pin step showed nothing and said nothing, so the GM added the page by hand under Links. The window now finds the page itself: the scene's book (its `hexMapId`, or — for a painted copy — the tagged hex field's own bounds, the same fallback the tagger reads), that book's crawl entries (the deployed world copy where the pin step placed one, else the Journals pack), and the pages carrying this hex's number. It is scoped to that book, so another book's same-numbered page never appears; a hex of an imported book that is simply not keyed shows no section, as before, and only when the book's crawl is not imported (or the scene is tied to no book) does the section say why instead of vanishing; a page that is also a manual link shows once. Players are unchanged: they reach a page only through a pin, and only with Observer access.
- **The Party sheet's Carousing tab was unreadable with Shadowdark Extras installed.** Extras styles a class named `tab-carousing` for its own party sheet, a parchment fill with a 92% black layer over it, and the Party sheet's Carousing pane carried the same class name. Every line of the tab was dimmed to near black in both themes, and only the sticky Open a new outing bar stayed readable. The pane now has a class of its own, so Extras' style no longer reaches it.
- **A map painted in Extras lost its roads and rivers when Extras was switched off.** Extras draws a built map's road and river network itself, from a saved overlay, on every client, so turning it off left the painted hexes and dropped the roads and rivers. With Extras off the Enhancer now draws the same saved paths as plain lines, under the tokens and the fog; with Extras on it draws nothing and Extras draws its own. They are not Extras' hand-drawn pieces: Extras' Tile Flatten can bake the road and river overlays into the map image once, and then neither module has to draw them. The reader of Extras' stored hex records also no longer fails when Extras is off (it threw `Flag scope "shadowdark-extras" is not valid`); it reads the stored records directly, so a scene that was never adopted still has its terrain for encounters.
- **A map painted in Extras showed none of its keyed hexes by name in Hex Data, and Jump to pin could not find them.** Extras marks the note it places on each keyed hex with its own flag, and the Enhancer only read its own pin flag, so on a painted map the hover card and Hex Data named no keyed hex (270 of them on the Western Reaches) and a quest's Jump to pin found no pin, with Extras on or off. Both now accept Extras' note as the hex's pin; a hex pinned both ways lists its page once.
- **Players had no way to make camp from the Travel panel.** The Traveling and Resting steps drew Make camp for the GM only, so a player who owns the travelling party never saw it, though the camp itself already took their press. A player who owns the party now gets the button on both steps, and the camp window opens on their own screen. Another player still does not see it. If the GM is holding an encounter, the player is told to wait for the GM, not sent to a crawl bar they do not have.
- **World load no longer logs a failed request for every source book.** The step that gives an older world its calendar chapters checked each book's PDF with a request of its own, so a world that keeps its books off the server (a Forge copy, a fresh install) printed a console error for every book on every load. The check now reads the server's own folder listing — one call per folder, no failed requests — and the books that read as linked are the same.
- **Hexes the party reached were not shown to your players, and earlier reveals were lost.** The Enhancer kept the copy of a map's private hex records it loaded at startup. Foundry applies updates to a different copy and drops its copies after five idle minutes, so after the first pause (a camp, a long break) the kept copy was out of date. The players' view was then published from it with nothing revealed, and the next reveal was written back on top of the old data, erasing what had been revealed. Reads and writes now use the copy Foundry holds. Hexes already overwritten are not recovered.
- **A painted map finds its print when the print's top row is full hexes.** A painted map copies its print's tags and numbering only when it can tell which scene is the print; the check compared the print's first row (0 for a full top row) with Extras' layout, which leaves that value out when it equals the numbering origin, so 0 never matched "nothing" and the painted map came up with no terrain and no numbers. **Read the map** on a painted map, which has no picture, now says where the reading belongs instead of "The scene has no background image."

## [0.18.3] — 2026-10-11

### Fixed

- **Update painted map refused to run on the painted map itself.** Tagging a painted scene (the Hex Paint Brush there, then Update painted map) answered "No painted Extras map of this size to update", because the scene you are on was always counted as the print. A scene that holds painted tiles is now a target. A painted copy of the Western Reaches also keeps the shipped tile art, so a retagged keyed hex is repainted with its own tile, not a pool tile.

## [0.18.2] — 2026-10-11

### Fixed

- **The Western Reaches keyed hexes painted the old picks, not your numbered tiles.** 0.18.1 shipped the earlier hand-picked table, so a painted map showed generic tiles on hexes that have their own art. The table now points each keyed hex at its own numbered tile (257 of the 270; the 13 without one keep the earlier tile and icon). A numbered tile is a finished picture, so the centre icon that sat on the generic tile is no longer drawn over it.

## [0.18.1] — 2026-10-11

The Western Reaches map now carries its hand-picked tile art.

### Fixed

- **Western Reaches keyed hexes got no hand-picked tile art.** The 270 tile choices were only read from a file the GM loaded on each map, so a map built from the release painted every keyed hex from its terrain pool. The Hex Tagger now loads the Western Reaches table itself on the Western Reaches print (the button reads Tile art (270)) and Build painted map paints it. A file you load with Tile art still replaces it whole. The table names tile and icon files only: no book text. Send to Extras still paints nothing, and Update painted map still repaints only the hexes whose terrain changed, so build the painted map to get the art.

## [0.18.0] — 2026-10-11

The Western Reaches release: overland travel across the map that came with
your book, with its keyed locations and encounter tables on every hex, plus
the core rulebook's Modes of Play, dying and stat damage, a Quest Log and the
GM Guide's 21 trainers. **Foundry 14 is now the minimum.** Shadowdark Extras
stays optional. Where a feature hands data to it, the entry says which Extras
it needs.

### Highlights
- **One Start button for hex travel, and a click walks the route.** Start opens the first travel day for you, a normal pace forages by itself, and the route shows each hex's cost before you click.
- **A clock bar and a calendar that knows the sky.** The date, time, season and sky sit at the top of every hex map, and the calendar lists holidays, equinoxes and eclipses and keeps a journal of the party's travel.
- **Camp remembers last night's choices.** A new camp starts with the fire source and each task already set, torches are spent without per-character consent, and task rolls say Success or Failure.
- **The Party sheet runs camping, carousing and downtime.** Carousing has its own tab with one shared tier and cost, Downtime, Warbands and Bastion tabs sit beside it, and players get their own view.
- **Hex fog is kept per party, and the GM can reset it.** Each party reveals its own hexes, the GM can see the fog as players do, and Hex Data ties quests to a hex.
- **Temporary hit points.** A pool that damage spends before HP, shown on the Player sheet and the crawl strip; the Cook's meal gives 2 temp HP for a day.
- **Bastions, Warbands and mounts you can ride.** A Bastion actor with upgrades, a Plan and monthly disasters; Warband units with upkeep, healing and mass-combat morale; a Token HUD button to ride a mount.
- **A step-by-step import wizard, and an update notice.** The wizard imports your books and builds the adventure maps, and the first load after an update tells every user what changed.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Temporary hit points.** A character can now carry a pool of temp HP that damage spends before HP. The Player sheet has a **Temp HP** number under the HP box, the crawl strip shows `3/3 +2`, and `game.shadowdarkEnhancer.tempHp` (`of`, `set`, `grant`) lets other modules and macros grant them. Healing leaves the pool alone, a new grant replaces it only when larger, and HP is never raised above its maximum, so a hit no longer drops a character who was raised over their maximum back to it (the system clamps HP to the maximum on every hit). Shadowdark Extras spends the pool from its damage card and from its aura, template, duration-spell and focus-spell damage, from Extras 6.16.1, the release that closed shadowdark-extras#215; older Extras write hit points directly and do not.
- **An update tells every user what changed.** The first time you load a world after the module updates, a short window lists the main additions in that release, how many changes and fixes came with it, and a link to the full release notes. It shows once per version per browser, and a brand-new install gets no window (there is nothing to be told about). When the GM has importable content waiting, the importer's offer to import it comes right after, so the two never stack. The list is read from this changelog; a `### Highlights` section in a release, when it has one, is what the window shows in place of the first eight additions.
- **A new world is asked to run the quick import wizard first.** The GM of a world that has imported nothing (no finished wizard run, no linked book) now gets a prompt at load: **Open the quick wizard** or **Not now**. It is asked once per module release, so **Not now** is not a nag; the wizard stays at Crawl Bar > Tools > Importer. A world that has imported is not asked, and the update prompt for new importable content is unchanged.
- **Battle maps from the Random Encounter window.** A creature's row in a rolled table, and a creature in a table you are building, has a map icon beside Place; a creature the window has rolled has **Battle map** and **Choose map…** beside Post and Place. So a battle can be set up from Tools, Encounter as well as from the Encounter panel and the posted card. Same flow: the default map for where the party stands, or the picker when the terrain is unknown or you chose.
- **The crawl strip can be turned off, and the Crawl Bar stays.** The GM gets **Turn off the crawl strip for everyone** in the Crawl Strip settings, and every user gets **Turn off the crawl strip for me** in the same Crawl Strip settings, which now open for players too (kept per browser). Either one hides the strip; a player cannot bring back a strip the GM turned off. The Crawl Bar, turn advances, initiative and the relays are untouched: only the strip's cards are not drawn.
- **A slim crawl strip.** **Slim crawl strip for everyone** (the GM, in the Crawl Strip settings) and **Slim crawl strip for me** (every user, in the Crawl Strip settings) drop every portrait; either one turns it on. Each character is a short card, never wider than a full card and narrower as more characters are on the strip, with the name, then initiative, AC and HP as a number, then Luck, movement and the light. The card itself fills to the character's HP in the HP bar's colours, so there is no bar. The round and turn buttons shrink to a small block and the Merchant Shop button is left off (the GM has Tools on the Crawl Bar; players use the shop's chat card). Under 90px wide the shield, heart and walker icons give way to colour. The hover action menu is the same, and a party too big for one line wraps onto another. The Game Master card shows just its name, so its portrait can only be changed with the full strip.
- **Tie quests to a hex from Hex Data.** The Hex Data window has a **Quests here** card on a numbered hex: the quests tied to it (open or unlink each) and a picker to link any other quest. It sets the quest's Hex and remembers the scene, so a hex number that repeats between books no longer shows the quest on the wrong map or sends its Jump to pin there. Quests typed in the Quest Log still match that number on any map. A quest already tied to another hex shows that hex in the picker.
- **A master Key Locations journal, with a link to every hex.** Importing a book's key locations now also files one journal, *Key Locations: <book>*, with a page per region and a table row per keyed hex: the hex number, the location's name (a link to its write-up) and its terrain. Click a hex number and the map pans to that hex on the scene you are viewing, whether or not a pin was placed there; on a scene that belongs to another book, or one that is not numbered, it falls back to that hex's map pin on whichever scene has one. A world that already imported the book builds it with `game.shadowdarkEnhancer.hexMaps.buildKeyIndex("GMWR")` (GM only, reads no PDF, leaves the write-up pages as they are). It holds only what your own import filed, and it is rebuilt in place by the next import.
- **Fix mis-tagged tiles on a painted map without rebuilding it.** After you retag hexes in the Hex Tagger, **Update painted map** (under More) lists the hexes whose terrain now differs from the painted Extras map you built from it, and on confirmation repaints just those with the tile for the new terrain, updates their stored terrain and redoes the beaches around them. Names, descriptions, tokens, pins, notes and fog are untouched, where Build painted map made a whole new scene. Needs a Shadowdark Extras that exposes `repaintHexTiles`.
- **Reset the hex fog.** A new button in the Hex map toolbar group, after the two fog switches, puts hexes back to unexplored for one party or for everyone, over the whole map or one region. A line in its window says how many hexes it will hide before you press the button. Terrain, notes, links and roll-table settings are never touched, and first-entry tables roll again only if you tick the box. The last reset can be undone from the same window.
- **Ride a mount on the map.** A horse button on the rider's Token HUD climbs onto the targeted or nearest free mount next to the rider (one square). Ctrl+Z on a ridden mount takes the rider back with it, and a rider in a marching party stays on its mount. Only Mount actors can be ridden; a new Mount's token is 2x2, and a smaller one grows to 2x2 when mounted. The rider stands in the mount's bottom-left square, drawn on top, and follows when the mount moves. The mount spends its own movement and the rider spends none for the ride. The same button dismounts; moving the rider on its own or deleting either token also ends the ride. One rider per mount, and both stay separate actors. A player can mount only a Mount they own; the GM can seat anyone on any Mount. The Mount sheet's Riders tab (overland travel) is unchanged.
- **The adventure maps come in as they were reviewed.** Every adventure map the importer builds now matches the reviewed maps: the corrected walls, secret and locked doors, every creature where it stands (named ones with their names, and none on the City of Masks maps), the traps with their checks and damage, the moved pins, the extra lights, and the stairs, ladders, shafts and trapdoors as paired teleport regions. A link between two maps (the Library of Leng's levels, the Mines and the Iron Fortress) is joined as soon as both maps are in the world, built or imported from the Adventures compendium, and an end whose other map was deleted and built again is joined to the new one. Traps now come in on every map that has them; a trap's own words still come from your book where the book prints them, and the trap is built without them when the book is not linked. Building a map again only adds what is missing.
- **The key map's secret doors, locked doors and barricades on the adventure maps.** The S, L and B symbols the book's key map prints, and the clean map leaves out, are read from your own PDF when a map is built and put on the scene as hidden tiles in the book's style, so the GM sees them and the players never do. Building again adds only a missing one. Macros add them to a scene with `game.shadowdarkEnhancer.traps.placeAdventureMarks(scene)`, which touches nothing else, so a map whose walls you corrected by hand can get them safely.
- **Monsters an adventure map places are filed in a folder for their book.** The World Actors tab used to get them all in one flat list; a monster made when a map's creatures are placed now goes into its book's folder (Cursed Scroll 1 to 6, the Western Reaches mini adventures). An actor that already exists stays where it is.
- **The import guide can keep adventures in a compendium instead of loading them into your world.** When adventure maps are added, the Ready page asks where they should go. Keeping them in the new Adventures compendium builds each adventure as before, packs its scene, journal and creatures into one Adventure, and removes the world copies, so the world has far fewer documents to load (the adventure scenes alone are about 17,000 walls, notes and tokens). Open an adventure and press Import when you run it, or run the guide again with the world option and it imports it for you. Importing, from the guide or the Adventure's own Import button, only creates what is missing: a creature you edited is left alone, a creature of the same name the world already has is used instead of a second copy, and the book's folders are made once, not once per adventure. Loading into the world is still the default. Map pictures stay in the world's adventure-maps folder, and hex maps are always built in the world.
- **The party token wears the party emblem.** Picking an emblem puts it on the party's token and on the party actor's picture as a hex-shaped image, so on a hex map it sits inside its cell instead of overlapping the edges like the old square did. Any change to the emblem updates the tokens; new party tokens and the hex-map token use it too.
- **Party sheet: drag items.** A party item row can be dragged onto a character sheet, moves to the character, and an item dragged from a character onto the party sheet now moves too (Ctrl copies) instead of duplicating.
- **Party sheet: remove an item.** Each party item has a trash button next to Give to, asking first, so an item can leave the party without going to a player.
- **Fast travel for the GM.** With the party token selected on a hex map, Shift-click the end of the route the cursor shows and the party arrives at once: no day needed, no hexes spent, no encounter checks, no time passing, no camp and no rations. It needs no way there: Shift-click open water without a boat and the party is simply there. The fog still lifts along the way. Move the clock from the bar if the trip should take time. Refused while an encounter is held; players' Shift-clicks do nothing.
- **Find the party and open its sheet from the clock HUD.** Two buttons before the Travel icon: a crosshairs that pans the map to the party token, pulses on it (on your screen only, not the players') and selects it, and a shield that opens the party sheet. If the party token is on another scene, the crosshairs names the scene instead. With several parties on the map it finds the selected party, else the one travelling, and when neither is known it says to select one instead of guessing the first.
- **The GM can see the hex fog as the players do.** The Hex map group on the left toolbar has a new first button (two people) on any scene where the module draws the fog. Unexplored hexes are drawn as a faint veil for the GM so the map can be edited; with the button on they are solid black, exactly the players' view. Click again to go back. The choice is kept in this browser, so it survives a reload; the veil is 60% black.
- **The GM can switch the hex fog off to review a painted map.** A new button in the Hex map toolbar group, beside the see-the-fog-as-the-players-do one, takes the faint veil off every unexplored hex on this browser, so a colour map made with Shadowdark Extras can be read whole. The Hex map group now also shows on an adopted scene Extras built that has no tags of its own, with the two fog switches and the hover-card switch (the tag pictures, brush and tagger need tags). Players' fog and each party's discoveries are untouched; the choice is kept across a reload.
- **Hide the hex hover card.** A switch at the end of the Hex map toolbar group stops the card that follows the mouse over the hex map. It is per GM and stays off across reloads.
- **Camp remembers last night's choices.** A new camp starts with the fire source and each character's task, stat and options already set from the night before, so a party that does the same thing every night just presses Lock. Anything that no longer fits (an Entertain target who left, a finished Repair) is left blank to choose again.
- **Camp torches no longer need consent.** The per-character "I consent to contribute this PC's torches" switch is gone. When the fire needs torches (Existing torches, or Firewood failed), the party's own are spent first, then those of the character holding the most, and so on until three are found.
- **Camp task rolls say how they went.** The chat card for a camp task now reads Success or Failure against its DC, and a success says what it gave: Hunt and ammunition Craft show their own 1d4 / 2d4 roll with how many Rations or pieces were found, and the other tasks name their effect (a torch crafted, a campfire lit, who gains luck, which watch half).
- **The calendar knows the sky and keeps a journal.** The month view lists, under its grid, everything that falls in the month: the equinoxes and solstices, the day each season begins, the holidays, and the eclipses (of the Sun and the Moon) that someone in Avignon could see, with the hour and how much is covered (years 1200 to 1500). A GM adds notes and quests to any date, optionally GM only, and removes them with the x; players read the rest. The module logs the party's travel as it goes: setting out and ending travel, each camp (hex, terrain, region, weather) and each encounter a travel check draws (the encounters are GM only). The dates are the ones Foundry's Simplified Gregorian calendar prints, which in the 1300s is the Julian calendar: in 1348 the spring equinox is 12 March and the summer solstice 13 June. The holidays that follow the sun (the Duke's Ball, the Night of St. Anton) now fall on those days, not on 21 June and 22 September.
- **A new campaign starts on 12 March 1348, not 1 January of year 0.** A world whose clock has never been set is moved to 12 March 1348, 08:00, once, when a GM first loads it. The Time panel's "Set date and time" box is gone: a GM clicks the month and year at the top of the calendar and types the day and year and picks the month (no time to enter; the clock keeps its hour). The moon now counts its average month from a real new moon, so its full moons line up with the eclipses (before, from the calendar's first second).
- **Players see the holidays and holy days on the calendar too.** The journals compendium is the GM's, so players saw none. A GM's client now keeps a copy of just the holiday pages' text and the list of imported holy days in a world setting, refreshed when the world loads, when the month view opens and after an import, and players' calendars read that. They get the day's effects, the page text and the holy days' lines, but no page to open. A GM can switch any single holiday or holy day to GM only, in its panel, and players' calendars then leave it out (a GM-only one is not in the copy players read at all).
- **Clicking a day in the calendar shows what it is; it no longer moves the clock.** The panel that opens lists everything on that day. A holiday shows what it does to carousing and the book's page text, with a button to open the page; a holy day shows its god, when it falls and a line on what it is, with a button to open the god's page. Clicking a line in the list does the same. A GM's Go to this day button in the panel moves the clock, at the same hour.
- **The Player's Guide's holy days are on the calendar.** Adding the Player's Guide to the import guide files a page for each god (pp. 190 to 205) and the month view lists their holy days: the dated ones on their day (Feast of the Covenant on the seventh day of spring, Ram's Run on the first, each new moon of summer for the Night of Whispers, each full moon of winter for Candle-Burn), and the loose ones ("high summer", "late winter") as a line for the month with no day. Four with no date to show are left out. The module carries only the names, gods and timing; the text is on the imported pages.
- **A world that already imported its books gets the holidays and holy days too.** When the world loads, the GM's client files the Cursed Scroll 6 holidays and the Player's Guide holy days from the books you have linked, if they are not filed yet, and says so once. The calendar's note about missing holidays now also shows while the holy days are missing.
- **The calendar's date fields keep what you typed** while the clock bar redraws (a travel line, a combat change), and the wiki says plainly that GM only hides an entry from the calendar rather than keeping it secret.
- **Importing Cursed Scroll 6 puts the City of Masks holidays on the calendar.** The import guide files the holiday pages (pp. 46-47) after the library import, so there is no separate Chapter to journal step; a world that already has them is left alone.
- **Hover a rolled creature for its stat card, double-click to open its sheet.** In the Encounter Roller's result card and table preview rows, and in the hex clock HUD's Encounter panel, hovering the creature shows its level, AC, HP, movement, attacks and features, and a double click opens its actor sheet, so a werewolf on a travel roll can be read before the table is told anything.
- **A battle map for a travel encounter, one click away.** A held travel encounter (the clock bar's Encounter panel) gets a GM-only **Battle map** button with **Choose map…** beside it, and its posted chat card gets a **Battle map** button for the GM. **Battle map** sets up the default map for the party's hex terrain: the map's scene is made the first time and reused after, the party's characters and the rolled monsters are placed on it (the monsters at the distance the roll gave them, 10, 30 or 60 feet from the character in front for close, near and far, less where the map runs out, or across the water or lava on the few maps where that strip would run through it), and it opens for the GM only while the art loads on every player's computer, with a line per player showing how far each has got (a player who leaves is not waited on, and one who joins is asked to load; reload your browser and the readout comes back by itself). One battle is set up at a time, and setting up on a map that has one gives you that battle back. **Bring the table** then makes it the active scene for everyone, with the party's torches as they are then (so a night battle is lit by the torches the players have lit), and builds a combat from the placed tokens, not started. **Change map…** moves the tokens to another map until you bring the table. The battle's own panel names who you are fighting: the creature and how many, and the distance, activity and reaction rolled for them. **Return to travel** puts everyone back on the hex map: it ends the battle's combat and then takes down only the tokens the battle placed (if the combat cannot be ended, or some tokens cannot be taken down, it stops and keeps the battle, so you press it again), and after a fight (the table was brought) the travel carries on: if the battle's scene turned the travel into a crawl, which it does where the table's active scene decides between travel and crawl, the party is put back on the road, and then what Continue does is done, so the party moves, time passes and checks roll again; a battle you only set up leaves the held encounter held. **Keep this battle** first saves a copy of a shipped map with its tokens into a Saved encounters folder; on a scene you brought yourself nothing is copied and its tokens stay where they are. **Choose map…** lists the maps made for the terrain (the default marked), every other map with a chip for each kind of ground, and any scene already in your world, which is used as it is, with Day, Night and Camp toggles (camp art on the maps that have it, its fire a light on the map that is lit while the party's camp has a fire burning and out when it has none). A terrain's default is its first map until you pin another or choose Pick at random, any map can be switched off, and on river, lake, ocean and arctic sea maps the party starts on the boat's deck. **Preload battle maps for players** in Configure Settings (on by default) turns the early loading off. The maps are art by 2-Minute Tabletop under CC BY-NC 4.0, credited in CREDITS.md, and macros reach it all through `game.shadowdarkEnhancer.encounterMaps`.
- **Right-click a hex with the Hex Brush open to copy its terrain and features.** The brush picks up whatever the hex under the cursor says (a terrain the map's list lacks lands in the Other box), so a good result can be painted straight over a bad one. A right-drag still pans the map.
- **The Hexplorer's terrain is a dropdown, not a text box.** It offers the map's own terrains (the same list as the on-map editor, alphabetical); to name a new one you pick "other…" and type it there. Nothing is typed by default any more.
- **The hex tagger's terrain dropdowns are alphabetical.** The review sheet, the Legend cards and the import wizard's hex check listed terrains in the book's printed order; they now sort like the on-map editor's list, with (untagged) first and other... last.
- **The import guide offers monster art.** When the guide finishes and monsters were imported, its Done page shows a Monster art card naming the token art you have installed (Monster Manual, the Pathfinder token packs, Shadowdark Community Tokens and so on). Apply monster art uses it for the imported monsters, the same as the Monster Art manager's Apply: it replaces only default art, never a token you picked, and copies nothing. With no art installed there is no card. The Monster Art button in the Actors sidebar still changes any monster by hand.
- **Double-click a tile in the hex tagger's review sheet, or a Legend card or hex check in the import wizard, to see it on the map.** A tile on its own is hard to call a coast or not; the double click pans the map to that hex and pulses it for you alone (the players see nothing).
- **The import wizard checks the hexes it was unsure of before it finishes a map.** After you name the Western Reaches terrain cards, the Terrain page shows the doubtful hexes (the ones the Hex Tagger rings in amber) forty at a time, worst guess first, each with its picture and its best guess. Change the wrong ones and press Confirm; anything you leave alone is accepted. Skip the rest leaves the others as the engine named them. The Done page then has a Paint over mistakes button that opens the map with the Hex Brush ready.
- **A hex painted while the Hex Tagger or the wizard's terrain page is open is no longer undone by its next save.** The wizard's hex check never heard the brush, the on-map editor or the Hexplorer, and the Hex Tagger window ignored them until it had saved once, so Apply or Confirm put the old tags back over the new paint.
- **A Hex map group on the left toolbar.** On any scene with hex numbering the GM gets one-click tools under the Tokens, Tiles and Regions controls: show terrain tags, show regions, show encounter zones (the three pictures switch between each other), the paint brush, review the hexes most likely wrong, and open the Hex Tagger. Regions and zones appear once the map's borders have been read. The same actions are still in the Hex Tagger's Map tab.
- **The Hexplorer shows a hex's random encounters.** The GM's hex window has a Random encounters card: the table a wandering check on that hex would roll right now (its region's printed column for the hex's terrain, day or night and moon read off the world clock, else the table mapped to the terrain, else the active one), a line saying which of those it is, a Roll button that rolls it in the Encounter Roller, and a button that opens the table. It reads the saved cell, so save a terrain change first. Players' hover and click cards never show it.
- **Traps for map making.** Give any Scene Region a **Trap** behavior (Region config, Behaviors, add): its name, what sets it off, its effect, the ability check and DC (Dexterity DC 12 to start; None skips it), a damage roll, a chance (written 1:6, a 1 in 6 chance each time) and GM notes. It fires once when a token moves in, on entry and every round after (a combat round during a fight, otherwise a crawl round), or only when you press **Spring this trap now**, for a shrine that fires when touched. The chat card is the Party's Request roll card: each character caught has a Roll link, the card shows who passed and who failed, and each who fails has the damage rolled in chat and taken off their hit points (turn that off with Damage those who fail). **Holds those caught** makes quicksand: whoever moves in takes the damage at once and every round after, pass or fail, and cannot move; the check is their escape roll, and a pass frees them. A **Roll a random trap** button fills the name, trigger, effect and damage from the Shadowdark system's own Trap tables, and `game.shadowdarkEnhancer.traps` makes, springs and releases traps from a macro. Regions are hidden from players, so a trap stays hidden.
- **Every adventure dungeon map gets its walls, doors, light and creature positions when its scene is built.** The module now carries the wall and door positions of each adventure map as data (fractions of the map picture, no art or book text), worked out and checked ahead of time, and builds them with the pins: the Hideous Halls of Mugdulblub, the Iron Fortress and the Mines, the Sea Wolf King's caves, Wortwick Monastery, the nine Cursed Scroll 4 mini-adventures, both Libraries of Leng and the six Western Reaches mini-adventures. Walls follow the rooms, corridors and caves, solid pillars and pits are walled all the way round, and a closed door is placed wherever the map draws one (a secret door the book names but the map does not draw is not built). Running it again on a scene that already has them changes nothing: the walls and lights already there stay as they are, so a hand-corrected wall or a tuned light is never put back. A scene whose picture is not the shape of the book's map gets none. Fixed lights the book names (the Howlers' campfire, the Iron Fortress's and the Mines' magma, the Black Ziggurat's glow, the Forge's furnaces and so on) are placed and shine as soon as they are built; the Iron Fortress map is also darkened part way the first time, so its magma glows orange. Creatures filed under a room are placed in that room's own squares, never in the rock, another room or behind a closed door, and a big room fills completely however many creatures it holds (not only its nearest 200 squares). A few pins that sat on a wall line or outside their room moved onto their room's floor.
- **The importer sorts what it makes into folders, and an adventure's journal now starts with the book's overview.** The world's Journals and Scenes tabs get a folder for each book (Cursed Scroll 1 to 6, the Western Reaches, the Western Reaches mini adventures) and one for the hex records, filled when the import guide finishes and whenever an adventure map is opened; only the module's own documents that are not in a folder yet are moved, and `game.shadowdarkEnhancer.tables.organizeWorld()` does it for a world already imported. An adventure's journal also gets the pages in front of its key, read from your PDF: for The Hideous Halls (Cursed Scroll 1, pages 50 to 52) the room key, background, factions, rumors, order of battle and random encounters, ahead of the numbered locations; likewise the Cursed Scroll 2, 3 and 5 adventures, the City of Masks overview, and the blurb and random encounters of the Cursed Scroll 4 and Western Reaches mini adventures. Running it again adds pages that are missing and never overwrites one you edited.
- **An adventure's journal is laid out like the Lost Citadel quickstart's.** One Overview page (room key, background, factions, rumors as a table, environs and entrances, order of battle, an H2 each), an "Areas 1-27" page for what holds in every area (danger level, light, doors, the random encounters as a table), then a page for each area named "Area 12: Meteorite Room" and listed under it. Each area page opens with the player-safe description as bold labels (**Walls:** …), then the GM's bullets with the book's arrows nested under them, as the quickstart does; a book's dice (2d4) are inline rolls, a "DC 12 DEX" is a request to the players, and the bold creature names your bestiary knows stay bold links. The rumors have no header row and the d-tables do, and every table carries its own caption. The City of Masks keeps its own pages. An import that replaces the module's pages (not the wizard, which keeps what is there) swaps the old seven overview pages for these two. Only those old pages go: a re-read that finds just part of the overview never deletes the pages an earlier read made, or any you added. The magic items and treasure the text names (the system's magic items, and the items the importer made from the books' treasure) are links to them, the roll tables the importer made for the adventure (its rumors and random encounters) are linked just above the printed tables, and a book that calls an NPC by its first name ("Gordock", for Gordock Breeg) now links it too. A creature the book prints in plain type ("if Howlers are there") is linked like one it prints in bold, the first time on each page, but never a surname ("Sir Reginald Bittermold"). Like the quickstart, each thing the key prices ("a blue pearl (40 gp)", "20 meteorite chunks (30 gp each)") is an item of its own, a Gem for a gem and a treasure item for the rest, worth what the key says and filed in the importer's Items compendium under the adventure and the area; a spell scroll the key names ("Scroll of Charm Person") is a scroll that points at its spell, and the Halls' "random diabolical treasure" links to the Diabolical Treasure table. Items made on an earlier import are found again, never made twice. A creature whose name shares a bold run with its label ("Pool. Mugdulblub") links to its own actor, and the individuals a book lists after a creature ("Four young adult Bittermolds: Vort, Globriella, Murdock, Rogart", "Howlers. Clove, Gabby, Merv, Tobin.") link to that creature's stat block. The same goes for "a Librarian of Leng named Terkule", "Librarians of Leng named Darog (cool-headed) and Nuriok (gossipy)" and "Trolls: Sibolg (ringleader), Erdak (aggressive)". A person the book sets in bold and describes as a creature links too: "Kennelmaster Morgid (white mohawk, brash)" under a Duergar bullet, "Uzaru, a bent old stone shaman", and "Gaspar (efreeti, LV 12)".
- **A step-by-step import wizard.** The importer's front door is now a wizard for a world that has not imported yet: add your Arcane Library downloads (the zips as you got them, or the PDFs and maps inside), it checks every file, and one button imports the library, each book's adventures and keyed hexes, and builds a scene for every adventure map with its pins placed. Books are read from your computer and let go afterwards unless you choose to keep them (nothing is uploaded that is not needed, so a 145 MB book is no problem on The Forge). Hex maps are set up for you, all six of them: the grid is found (the Black River and Morzomotha, which the grid finder cannot read, have their grids measured into the module, and the Black River's two halves are joined into one scene), every hex is numbered and the book's keyed locations are pinned; what is left is naming the map's printed terrain pictures once each, which the wizard's Terrain page does for you: the same picture cards as the Hex Tagger's Legend, one hex map at a time, with Skip this map to leave one for the Hex Tagger. Running it again adds only what is missing and reports the rest as already had. After the first import the importer opens the hub as before, and the wizard's Advanced link is always one click away.
- **An update that adds importable content tells you, and the wizard imports only the new part.** The once-a-version check now names the books the new content comes from and opens the wizard asking only for those (nothing, when they are already linked).
- **The Loot Generator can give a roll to the Party sheet.** "Party sheet (shared items and coins)" is a new choice next to Give: the items go onto the Party actor and the coins into its shared pool, where the Party sheet shows them. It uses the selected Party (or the only one).
- **The Loot Generator has favourite tables.** A star next to the table picker marks the selected table; starred tables are listed first under Favourites, and a Favourites only button hides the rest. The stars are yours alone (they are saved per GM).
- **The Request roll card shows the results.** Once a character rolls, their link on the card turns green for a pass or red for a fail (no colour when there was no DC) and shows the total, so you can read the whole card at a glance. Each character rolls once per card.
- **The Party sheet has Downtime and Warbands tabs.** Downtime shows the session's status and a row for each character (their pick and result), with the GM's Start session, Lock dice, End session and per-row Clear and Roll for, and an Open Downtime window button. Warbands lists the warbands under a party member's command, grouped by commander, with upkeep Paid or Owes N gp, open sheet, and the GM's Run month, Pay arrears and Return to service.
- **The Party Members tab has a GM bar and a spell row on casters.** One always-visible line: Who (a list of the PCs with an All box), an ability, a DC (12, blank for none), Request roll, then XP and Award XP. Request roll posts one chat card with a Roll link per character asked; its owner clicks it, the system's ability check runs, and the result is posted with pass or fail when there was a DC. A caster's card shows its spells by tier with the lost ones struck through.
- **The Party Items tab shows slots used and the maximum, an Add item menu (From compendium, with a new name search over the item compendiums, or Forge a magic item), a Give to menu on each item, and GM buttons to Add, Give and Divide coins.** Give coins moves coins from the party's treasury into the PCs' own purses and is refused if the treasury is short; Divide splits GP, SP and CP evenly among the PCs in whole coins and the remainder stays in the treasury.
- **A shared UI kit stylesheet** (`styles/sde-ui.css`, dark and light tokens plus parts) for the window
  redesign. No window uses it yet, so nothing looks different.
- **A map built from an imported book can open each keyed hex's crawl page from its map note.** The hand-off to Shadowdark Extras sent each keyed hex's text but never said which journal page it came from, so a painted map had no page for a note to open. The dataset now names the crawl entry and page of every keyed hex, and the hand-off files those crawl entries into the world first, but only an entry the world does not already have, so a journal you have edited is not overwritten (a page that journal lacks simply gets no note). If filing one fails, the build goes on without that note. Needs Shadowdark Extras 6.16.0 or later.
- **A colour map built with Shadowdark Extras carries your tags and regions.** "Build painted map" made a scene with the hex records but none of the print's terrain tags or region scan, so the Terrain, Regions and Zones pictures came up empty, its hexes had no printed number, and the encounter check never found the region's own column. When such a scene is opened, it now takes a copy of its print's tags and region scan, once, if exactly one tagged print has the same numbering size and grid and numbers its first hex from the map's top-left cell, as Extras does. The Hex map toolbar group shows there too. Nothing on the print changes, and a scene that already has tags is left alone.
- **Adventures in the Adventures compendium have their map as their picture.** Foundry only makes a scene's thumbnail when a scene is already on screen as the scene is created, so most adventure maps were built, and packed, with none and the compendium showed the plain icon. Building a map now makes the thumbnail when Foundry did not, and packing an adventure makes it for a scene that still has none. An adventure already in the compendium gets its picture the next time it is built and packed again.
- **A book too big to upload can be used straight from your computer.** On a host that refuses a book-sized upload (The Forge takes 50 MB a file on the Game Master plan; the Player's Guide is 145 MB), **Tools → Source PDFs → Use once** (now the default button, beside **Upload and keep**) lets the importer read the PDF from your own machine. Nothing is uploaded and nothing is saved in the world: the file is held in the browser while the import runs and let go when it finishes or the Importer closes (a stopped run keeps it). When an upload is refused the importer offers this instead of leaving you to start over. A book used this way has no "Open PDF" viewer links, because the viewer opens a URL. On The Forge the Source PDFs window says how big a file can be.
- **Free movement crawl** (Settings → Movement, off by default): in the dungeon crawl, outside combat, drop feet and turns. The strip hides the movement pill and the crawl initiative dice, order arrows and Reset, the ruler stops colouring against a budget, nothing is deducted or refused, and the out-of-turn lock no longer applies; the GM ends each round with Next Round, which still drives torches, light and the wandering-encounter check. Combat keeps feet, initiative and the lock exactly as before, and hex travel is unaffected.

- **Monster names in adventure text are links.** In every adventure's room pages (and
  Wortwick's Introduction), a creature the book sets in bold that your bestiary knows now links
  to that monster, so a room opens the stat block it names. A bold word that is not a creature
  stays plain, and Wortwick's "monks" link to the Acolyte, as its own "monks (acolytes)" says.
  Run Adventures again to add the links to pages you already filed.
- **Adventure maps come with their monsters.** Every adventure's scene now gets the creatures
  its rooms name, as hidden tokens beside each room's pin: the books set a creature's name in
  bold with its number just before it, and the module reads that from your own PDF, matches the
  name to the core bestiary or your imported monsters, and places one token per creature in its
  own square around the number (the pin stays visible). Dice counts (1d4), chances (2:6) and
  creatures said to be in another Area are left to you. A **skull button** in the Place
  locations window places them for pins you clicked in yourself; pressing it or Auto-place
  again never doubles a creature.
- **Wortwick Monastery imports whole, with its monsters on the map.** The adventure was read
  from the wrong pages and stopped at room 5, losing the Chapel (with its hidden cache) and the
  Abbot's Quarters; it now files all seven rooms, plus an **Introduction** page (Raiding, The
  Monastery, Inhabitants) that sorts first. Its map marks every monk, knight and the abbot with
  a letter, so the scene now gets a hidden Acolyte, Knight and Priest token for each in the
  square the book draws it in (12, 4 and 1, the counts the book's text gives), from the core
  bestiary or your own imported monsters. Pressing Auto-place again never doubles them.
- **Adventure map pins match the books' GM key.** Pins are now numbered black chips drawn
  for the module (SVG, numerals traced from Montserrat Bold, the font the key uses), not the
  generic book icon, so a map reads like the book's own. Pins you placed earlier take the
  new look the next time you open the scene's Place locations window.
- **Adventure map is one step.** Choose the map image that came with the book from your
  computer (it is uploaded to your world for you) and the module
  recognises the adventure from the file's name, imports its journal from your PDF if you
  have not, builds the scene and pins every location it knows the position of. Choose the
  adventure from the list when the file's name does not say.
- **Every adventure places its own pins.** The module now ships where each room number
  sits on its map for every Cursed Scroll adventure and every Western Reaches Mini
  Adventure, as positions only (fractions of the map, so any resolution fits). Pick the
  map image, and Adventure map builds the scene and pins every location with no
  clicking; an **Auto-place** button does the same for an existing scene, and you nudge
  any pin that misses. The map image has to be the same shape as the map the positions
  came from; if it is more than 3% off, nothing is placed and you are told why. For a map
  of your own, the placer's **Copy layout** button turns a map you have placed into data
  that can ship with the module.
- **The six Western Reaches Mini Adventures import as journals.** Tools → **Adventures**
  now also reads House of Rogues, Grotto of the Golden Swan, Forge of the Metallic
  Sisters, Fallen Keep of the Emerald Knight, Burial Mound of Kaghan and Chapel of the
  Plague Priestesses from your own PDFs (each is its own two-page book): one journal
  each with a page per numbered room, 54 rooms in all, "Area N" references linked. Their
  maps come with positions too, so Adventure map pins every room with no clicking.
- **Retry-safe shared quest payouts.** Confirmed recipients/effects are saved
  before payout; per-character XP, coins, items and renown finish once after
  partial failure or reload. Paid follows successful intended effects, empty
  recipients are refused and old Paid quests stay paid without back-pay.
  Failed XP/renown chat cards resume separately from Paid without repeating
  rewards or successful reports. Gold each is available in the Quest Log;
  the API also accepts optional gp/sp/cp rewards. Native Party/Camping/Carousing
  and exploration docs explain optional Extras seams and unguarded-provider
  limits. No release, publication or deployment is implied.
- **Native adopted-scene hex fog.** One static overlay separates revealed terrain
  from visited keyed locations. Tokens, route prices, coordinates, tooltip and
  pins share disclosure; a visible mountain does not disclose its dungeon.
  Paid selected-party travel visits cells; dawn only reveals terrain using the
  native grid and imported visibility rules. Legacy fog and first-entry table
  history are imported once without changing Extras data. Already-adopted,
  untouched legacy records retain revealed terrain during the fog upgrade;
  authored discovery and edited records remain authoritative. GM conceal preserves
  visits and arrival history. Older Extras without the ownership stand-down
  guard keeps overlapping native fog off, with one notice and no setting changes.
- **Native Hexplorer tooltip and GM editor.** Hover a numbered cell for its
  disclosed terrain, features and public notes; adopted unnumbered maps use
  their native offsets rather than invented numbers. A short map click keeps a
  small card with permitted journal/table links and the GM's Edit button.
  The editor writes terrain and line features to the existing tags and rich
  features, notes, links and discovery to the native records. Travel pricing
  and disclosed views update immediately, without export/import or Extras.
  Pins, token drags and long-press pings retain their existing handlers.
  Extras' tooltip must be disabled before the native observer runs alongside it.
- **Native scene-offset hex records and lossless adoption.** A single facade
  composes existing terrain/feature tags, pinned keyed pages and regions with
  rich records. Eligible scenes automatically import Extras' legacy records
  into a GM-only journal compendium, preserving unknown fields, custom links, negative
  offsets and original conflicts; existing Enhancer edits win. Gameplay on
  adopted scenes reads native data with Extras disabled. Player projections
  include only disclosed fields; explicitly hiding a visited location also
  suppresses its pinned page title and link in the player facade.
  Extras' original store is unchanged and may
  already be player-readable; adoption cannot undo past disclosure. The SDX
  authoring/painter-feature merge remains available. GM-only permissions and
  filtered player views provide ordinary Foundry spoiler protection, not
  encryption or confidentiality against deliberate raw document API access.
- **Native basic carousing and Party history.** Each PC owner confirms their own participation; personal coins only, no subsidies. Imported
  Core or GM-selected tables gate all spending. Manual settlements, holiday
  admission/event bonuses, downtime exclusion and 14-real-day cooldowns work
  without a map or Extras. Saved rolls and actor-local progress protect Resume;
  only explicit unconditional XP/Luck gains are automated; loss, negated/custom
  rewards, narrative, expanded holiday and non-coin wealth effects stay visible GM actions.
  Independent history feeds one stable Session Recap row. Extras' enabled
  Carousing feature disables the native flow; no hidden SDX journal watcher.
- **Mount full scores and daily nutrition.** Six editable full ability scores
  initialize once from NPC modifiers (`10 + 2 × modifier`), with separate
  ability damage and uncapped native NPC checks. A camel's CON 16 (+3) becomes
  15 (+2) after one missed daily meal; death is at full CON zero, never modifier
  zero. Listed mounts eat even when excluded from deployment, using their own
  inventory before explicitly approved per-mount Party backup. Actor/day
  receipts prevent repeat food or damage across reloads and party changes.
  Mounts take no camp tasks; unrelated NPCs and warbands keep their models.
- **Native PC camp nutrition and Overland nights.** Daily meals take a character's own rations first, then the Party's for the current shortfall. Unfed PCs take one full-score CON damage per day and get
  no rest recovery; fed PCs rest individually, with saved CON checks after an
  interruption. Actor/day bookkeeping survives reloads and party changes;
  item, HP and reward receipts prevent repeat spending or recovery. Overland
  alone advances the night and weather; existing pending Extras camps keep
  their executor. Persistent shortages permit an explicit hungry night.
  Resume retries a missing night summary without repeating any applied effects
  or time passage.

- **Native camping task setup (internal slice).** One persistent owner-choice
  window locks eight optional PC tasks, resolves Firewood before explicit
  three-torch fuel, and saves personal Hunt/Craft rewards, repairs, luck and
  task results without rerolls. Fire provides near light for eight hours while
  a PC stays nearby; starting camp during movement uses the committed token
  destination for both the fire's anchor and proximity. Native PC food and eligible rest are now integrated with
  Overland, including mount nutrition and full-score CON damage.
- **Party formation and linked member movement.** A fixed 3×3 header widget,
  remembered leader/follow/mount choices, and one Import/Export Members HUD
  entry share the compact Place/Recall service. Gather preserves linked Actors
  and token configuration; wall-safe release reuses tokens and stacks when
  needed. Deployed Party tokens remain selectable without aggregate travel;
  dungeon light is mirrored without duplicating fuel consumers. Owner actions
  and marching use the requested scene even when the GM views another map;
  extinguished member lights stay off through gather/release.
- **Player-facing hex coordinates.** Each user can enable Show hex coordinates
  in Configure Settings. Labels use the tagged map's published numbers and native
  flat-top column geometry, preserve leading zeroes, and follow the current fog.
  Off-map, unnumbered and unsupported grids stay unlabeled; toggling does not
  change the anchor or calibration.
- **Native Party window.** Explicit persistent Characters/Hirelings/Mounts roster,
  visible missing references, party/member quests and real embedded party items.
  Open it from the actor directory, Party token HUD or the clock bar's Party sheet button, including
  without a canvas. Owners may manage characters they own. Legacy flagged NPCs
  adopt in place; SDX Party actor types and unrelated sheets remain untouched.
  Camp and Carouse now open the native gameplay workflows described above.
- **Bastions.** A new Bastion actor type (Create Actor → Bastion): a House, Outpost, Keep or
  Castle with the printed AC, HP, upgrade slots and build time, and the twenty upgrades,
  built a week at a time from a treasury the GM sets, one of each. The sheet has an Overview
  (hit points, treasury, Advance a week, Repair at 1 gp per HP, the monthly disaster rolled
  to chat), the Upgrades, a Log, and a **Plan** that draws the bastion from outside or in:
  a House, Outpost, Keep or Castle as one connected compound of rooms, with a Roofs toggle
  that lays each room's exterior over it, zoom and pan, a card for each room, and SVG and
  PNG export. 75 pieces of hand-drawn art ship with it (`assets/bastion`, generated by
  `tools/bastion-art`). The effects (the Granary's saving, the Barracks' healing) are
  recorded; the **Granary** (a warband garrisoned there costs 10 gp less a month) and the
  **Barracks** (it heals 1d6 more a day) are applied, and the **Casino** earns 2d20 gp into the
  treasury at each month start the world clock passes (one roll a month in chat, each month
  paid once; a clock move longer than a year says what it skipped), and the **Library**
  gives the owning party +1 on Martial Training and Magical
  Research downtime checks, and the **Trophy Room** gives them 1 XP for each notable trophy
  placed on the sheet (through Party XP), and the **Vault** holds up to 100 gear slots of items
  dropped on the sheet, and a mount stabled at a bastion with a **Stable** shows no starvation
  warning, an **Aviary** sends one pigeon message a day, and the **Infirmary** is named on a pestilence
  roll (the patients have advantage on the check). The **Armorer**, **Blacksmith** and **Trading
  Post** open a shop window on the sheet that sells ordinary armor, weapons or basic gear to the
  party at 10% over list. The first two go through a new Garrison box on the
  Warband tab, and shown on the upkeep and healing cards. A bastion can name the party that owns it, and **Pay in** and
  **Pay out** move whole gold between a member's purse and the treasury (Extras keeps a
  party's own coins in its own data, so those are left alone). A **Bastions** panel lists the
  bastions you can see, or one party's, a card each (art, type, week, hit points, treasury,
  upgrades), from a crawl bar button (once the world has a bastion) and the Actors directory's
  right-click menu on a party. API 1.27.0 adds `game.shadowdarkEnhancer.bastion`.
- **The Cursed Scrolls' adventures import, and their keyed locations go on the map.**
  Importer Hub → Tools → **Adventures** reads the numbered locations of every
  Cursed Scroll adventure out of your own PDF (Cursed Scrolls 1 to 6: the Hideous
  Halls of Mugdulblub, the Fortress of the Burning Brothers, Wortwick Monastery, the
  Sea Wolf King's hoard, the nine Black River mini-adventures, the Library of Leng
  and the City of Masks, by district and as a whole city for its overview map) and files each adventure as a journal with
  a page per location, 290 in all, "Area 12" references linked. **Adventure map**
  then builds a scene from your own map image, sized from the book's printed grid,
  and a **Place locations** window drops a numbered pin for each location with one
  click apiece: the numbers are printed inside your image, so you show the module
  where each sits once. Skipped rooms and placed pins are kept on the scene, so you
  can stop and carry on later. This is the adventure half of the old Journal and
  Scenes tabs, brought back in a smaller form; it ships no book text and no maps.
- **The Cursed Scrolls' rumors, encounters and adventure tables import with the rest.**
  The importer always knew these tables existed, and never offered them: Importer
  Hub → Manage → **Roll Tables → Cursed Scroll N** now lists 48 (90 tables once each
  grid is split into its columns), and **Import all** on a book's folder files them
  from your own PDF. They are the region pages of the Gloaming, the Djurum, the Isles of
  Andrik and Morzomotha (rumors, Encounter Zone, Encounters, and the Djurum's and Andrik's
  Temperature and Wind), the Black River's rumors, points of interest, special encounters,
  terrain and day and night grids, and every adventure site's own rumors and random
  encounters: the Hideous Halls of Mugdulblub, the Fortress of the Burning Brothers with
  its Salamander and Duergar rosters, the Sea Wolf King's caves, the Black River's eight
  sites, the Ghoulish Library of Leng, and the City of Masks, plus the Black River's,
  Leng's and the City's d20 treasure lists. Every one was read row by row against the
  real page. A map's tables carry its key-location name, so a hex on a Cursed Scroll map
  finds its own encounter zone and the Guide's tables of the same region name are left
  alone. Three recipe options came with them: `list` (a page that is one numbered
  roster), `nth` (a caption printed twice) and `noise: "map"` (an adventure map's
  area numbers over a table), and a banded table now reads its faces as one run
  from the first, so a row that opens with a number is no longer taken for a face.
  The catalogue's row counts and dice were wrong for nine of these (the four region
  rumors are ten lines, the fortress encounters are d6s, the Hideous Halls' a d12, the
  two rosters 22 and 20 entries) and are corrected.
- **The tagger's hex numbers, for Shadowdark Extras' Map Coordinates.** The
  overlay that writes a number on every hex guessed its numbers from the map's
  shape, so on The Gloaming it put 001 on the castle hex that the book and the
  tagger call 102. `hexMaps.numberAt({ i, j })` (API 1.26.0) now gives any other
  module the number the tagger has for a cell, and `hexMaps.hasNumbering()` says
  whether a scene has one, so the overlay can show exactly what the tagger shows.
  Extras has to read it: until it does, its Map Coordinates still guess.
- **Change a map's first hex number in the Hex Tagger.** A scene made by **Hex
  map from image** starts as 0000 unless the dialog was told otherwise, and there
  was no way to fix it afterwards: the header only showed the anchor, and the
  number boxes come up only on a scene with no anchor at all. **More** now has an
  **Anchor hex** box; type the right number, press **Apply**, and every hex
  follows it. The Gloaming, for one, starts at 0001, so its castle hex is 102,
  not 101. Tags, regions, corrections and tile art already made are filed by number, so
  with any it asks before renumbering. To check a number, turn on **Show tags**
  and hover the hex.
- **Key locations from Cursed Scrolls 1 to 5.** Importer Hub → Tools → **Key
  locations** now offers the five Cursed Scrolls that come with a hexcrawl
  beside the GM Guide. Each files one journal entry named for its map and book
  (The Gloaming (Cursed Scroll 1), The Djurum, Isles of Andrik, The Black River,
  Morzomotha) with a page per keyed hex: 121 in all, read from your own PDFs with
  the same reader the GM Guide uses. The books print no summary table, so the
  entries have pages and no terrain rows. City of Masks has no hex key and is not
  offered. Set the map's **Top-left hex is number** to **0001** for The Gloaming,
  The Djurum and Isles of Andrik so the pages land on their hexes; the docs say
  how for the other two.
- **A ruleset for each map, and terrains beyond the printed list, in Rules
  Data.** The window held one set of tables, the Western Reaches', with a row
  for each of its printed terrains and no way to add another. A **Ruleset**
  picker now switches between the default (Western Reaches) and rulesets you
  add for other maps, each with its own terrain costs, hexes per day, hex
  visibility, climate and settlement limits. **New ruleset…** starts from
  nothing, or a copy of another, with the terrains you list (filled in from the
  map's Hex Tagger terrains when it has them); a box under the terrain table
  adds hills, marsh or any other terrain to any ruleset. **The scene uses**
  picks the ruleset for the hex map you are viewing. Travel, hex visibility,
  carousing and recruiting read the ruleset of the scene the party is
  travelling on, and the default for a scene that names none, so a world that
  adds nothing plays exactly as before.
- **Terrains on this map, and hex numbers on the legend.** The Hex Tagger's
  terrain choices came from one list written for the Western Reaches, so a map
  with a forest, a lake and a river was asked about arctic sea and lava on every
  card. A new **Terrains on this map** box above the cards lets the GM tick what
  the map has (and add a word of their own, like hills); the legend, the review
  sheets and the brush then offer only those, plus settlements and keyed
  locations. The ticks are saved with the map, and a hex already tagged with an
  unticked terrain stays selectable. Every legend picture is now labelled with
  its hex number, and clicking one takes the map to that hex and marks it for
  the GM alone.
- **Set the hex grid's corners by hand in Hex map from image.** When the
  detector puts the grid on the wrong hexes, or finds none, the confirmation
  window has a **Set the corners by hand** button: click the middle of the
  top-left hex and of the bottom-right hex on the print, and the grid hangs on
  those two points and the counts. Click the middle of the hex in the top-left
  or bottom-right corner picture to nudge it; changing a count re-fits it. A
  new box says whether the lowered columns end one row short, which prints with
  a jagged top and bottom edge do. No grid found no longer stops with a message;
  it opens the same window. The grid finder also stopped mistaking a print's tree
  and hatch rows for the hex height, which had read The Gloaming's grid at a
  third of its real size; that print is now found on its own.
- **Edit a character in the Character Builder, and undo the save.** A
  **Character Builder** button in the header of a player character's sheet, and
  **Edit in Character Builder** when you right-click a character in the Actors
  sidebar, open the builder on that character (GM or owner; never on NPCs,
  mounts, boats, warbands or lights). After **Save changes**, an **Undo last
  save** button in the builder's footer asks once and puts back what the builder
  changed: abilities, alignment, background, deity, coins, languages, name, art
  and items. Current hit points and luck are left as they are. (#168)
- **Level up an existing character in the Character Builder, one level at a
  time.** With the XP for it (level x 10, the sheet's own rule; a GM always),
  **Level up** in the builder's footer asks for the same choices a new
  higher-level character gets, for the one new level: a hit die added to the
  maximum hit points, the odd level's talent roll, and the spells the class adds.
  The save shows the level, maximum hit points and XP as old to new and creates
  only the talent and spells, like the system's own Level Up. **Undo last save**
  now also puts back the level, maximum hit points and XP, and says so. (#168)
- **Silent death timers.** A new option beside Hidden death timers, in the
  Deadly box of Modes of Play: a dying character posts no roll
  card at all: not the death timer roll, not the rounds left, not the d20 turn
  roll. The dice are still rolled and still count. With both options off
  nothing changes, and Hidden death timers still makes the timer roll and the
  rounds left GM-only, while the character's own d20 rise check stays in
  chat. (#290)
- **Travel reads the party and keeps a standing pace.** Start day asks nothing:
  the method is read from the party (mounted when every member rides a mount,
  sailing when every member is aboard one boat, else walking), and the pace is
  the Travel panel's standing **Normal | Push**, which holds every dawn until
  it's changed (and counts today too before the party has moved or foraged).
  The Start day dialog appears only when nothing says how many hexes a day the
  party makes. Every mount carrying the party now eats at camp.
- **Make this map playable.** The Western Reaches A0 map is recognised on any
  scene. The first time you view it you're asked once, and the Hex Tagger has a
  button for it any time. It:
  - numbers every hex with no setup, fitting the scene to the print when its
    grid doesn't match (asking first if things are placed on it);
  - fills the hexes it lacks, and region borders, from another scene of the
    same map, keeping your own tags;
  - writes and pins the book's keyed hexes;
  - hands the map to Shadowdark Extras once every hex has terrain;
  - opens the Legend when there's no terrain to copy.

  It runs only what is missing, then shows a checklist of what the map has.
  **Hex map from image** with the A0 file skips finding the grid. A re-scan of
  the region borders now keeps your corrections to it.
- **The Encounter panel.** Travel's encounter checks now roll quietly: no chat
  card, no pause, no window. A hit drops an Encounter panel from the clock bar
  for the GMs. It shows the check, each table the roll went through with its
  die (the zone, the category, the region's table), how many turned up, and
  the distance, activity and reaction. **Post to chat** shows the players,
  **Encounter Roller** opens the roller, and **Continue** runs the rest of the
  clock. The day's check hours are no longer whispered; they are listed in the
  Travel panel.
- **Camp in the book's order.** Make camp runs the camp before the night.
  With a Shadowdark Extras party, Extras' camp window opens for the tasks:
  Firewood first, and without a fire the GM is asked about burning 3 torches
  before the starred tasks. Then the rations are eaten. A creature in the
  night interrupts the rest. The Encounter panel and the Night step say so.
  At dawn, anyone who ate rolls CON (DC 12) to still benefit from the rest,
  unless their Bed Down succeeded. If Extras is turned off before dawn, the
  camp waits for it with a warning, so the rest it keeps isn't lost. The
  camp is saved before anyone eats or Extras' window opens. If something
  fails partway, pressing Make camp again goes on from where the camp got,
  even after a reload or a lost save. Nobody eats twice (at worst a ration
  goes uneaten), the night isn't longer, and a creature that interrupted the rest still
  counts. Once the dawn has closed the day, Make
  camp waits for the next Start day. The tasks need a Shadowdark Extras with
  shadowdark-extras#186. With an older Extras, no camp window opens, there
  are no tasks or campfire, and the rations are eaten here. (#257)
- **Travel encounters as often as you want them, and a panel that folds
  away.** The Travel panel's Encounters step has **Adjust** for the GM: the
  chance (1 to 5 in 6, one more on a pushed day) and the checks by day and by
  night (0 to 4 each), the book's marked; they're under **Settings →
  Overland** too. A new chance counts from the next check, a new number of
  checks from the next Start day. **Roll a check now** rolls one more at this
  hour, quietly. The Encounter panel's chevron folds it into a strip under
  the bar with the hour, what turned up and **Continue**. (#257)
- **Click a hex to travel there.** With the party token selected while
  travelling on the hex map, the cheapest route to the hex under the cursor is
  drawn with each hex's cost, and a tooltip gives the hexes, the miles, the
  points and the hours (and says when today hasn't enough left). A click walks
  the party there one hex at a time, the clock moving with each hex; the walk
  stops at an encounter, a bounce, or the end of the day's points. (#257)
- **The Travel panel follows the book's travel procedure.** Its eight steps
  (weather, sight, method, speed, traveling, encounters, resting, night) are the
  day's record: the step the day is at is marked, and any step opens to what
  happened in it. Sight counts the hexes the party sees by the book's rules,
  the same sum as Shadowdark Extras' hex fog. (#257)
- **Hex maps follow hex rules.** On a tagged print or a Shadowdark Extras hex
  map, no token gives light and no token sees, so a torch no longer reveals
  miles of map; the same characters keep their light and sight on a dungeon
  map. The party travels as one black hex token that fills its hex: Extras'
  party, or the module's own **Party**, put on the map when travel starts with
  no party token there and nothing selected. A player's own token never
  travels. (#257)

- **Fair days show the season.** On the map, a fair day now shows falling snow
  in winter and falling leaves in autumn, and nothing in spring and summer; a
  storm is still a rain storm (a blizzard in the cold) and an excellent day
  shows nothing. It is cosmetic: the weather and its rules are unchanged. A
  weather effect you picked yourself is left alone. (#294)
- **The weather rolls at each dawn.** While you travel, a clock step over a
  dawn now rolls the new day's weather and posts its card by itself, once even
  when the jump skips several days, so the bar no longer reads "none" for days.
  Start day and Make camp roll nothing more when it is already rolled, a camp
  keeps its own dawn, and outside Overland travel nothing rolls. (#294)
- **Show weather effects, per device.** A client setting (on by default) that
  turns the scene's weather drawing off on a slow device such as a Steam Deck.
  The scene keeps its weather and other screens still show it. It applies at
  once, with no scene redraw, and holds through the redraw a weather change
  causes. (#294)
- **A new day's weather reveals around the party.** When the weather changes
  (the dawn roll, the Weather button, a reroll) and the party token is on a hex
  map whose Hex Fog is on, the hexes around it are revealed at once for the
  day's conditions, without a move: an excellent day shows its extra ring. A
  storm adds nothing and hides nothing already seen. The module's own hex fog does this on a map it has adopted; on any other hex map it needs Shadowdark Extras' hex fog reveal (shadowdark-extras#185), and without that nothing happens.
  (#307)
- **The clock bar.** The date with its year, the time and the sky now sit at
  the top of the screen for everyone, on a hex map, in the look of the
  Overland demo: black, the engraved frame, the book's blackletter. Under it,
  the season and a sky dial that turns with the day, with the weather, the
  next sunrise or sunset and the moon's phase. A GM steps the clock back or
  on (a day, 8 hours, an hour, 10 minutes, a round), jumps to the next dawn,
  noon, dusk or midnight, sets any date and year, and switches the real-time
  clock. The month view shows the moon's quarters, today and the City of
  Masks holidays. While travelling, a step
  rolls the day's encounter checks it passes, and the bar carries the hexes
  left and the Travel panel. Settings → Overland → Clock bar: everyone, GM
  only, or off. It hides during a combat, and the Crawl Strip no longer shows
  on a hex map outside a combat. See *Clock and Calendar*. (#253, #257)

#### Overland travel

- **Travel on a hex map.** On a hex map, the Crawl Bar's **Start** begins travel. The Shadowdark Extras party token travels, or
  the one token you select. The Crawl Strip steps aside and movement isn't
  tracked. A combat takes over and hands back. **End travel** keeps where the
  party is for next time. (#229)
- **Travel days.** **Start day** opens a day of walking, riding or sailing
  (aboard a boat actor if you like), optionally pushed for half as many hexes
  again. Each move of the travel token takes the terrain cost of the hexes it
  enters from the day and moves the world clock. A day is 8 hours, so walking
  costs 2 hours a point. Storms and harsh climates raise the cost as the rules
  say, and a path costs 1. A move the day can't pay for bounces back to the
  last hex that was paid for. The Displace movement action repositions the
  token for free. The bar shows the hexes left. (#231)
- **Weather.** While travelling, the Crawl Bar's **Weather** rolls today's
  weather, posts it to chat and shows it on the bar until the next dawn. The
  Western Reaches rule is the default: a 1 is stormy, and a 6 is excellent
  and gives the next roll advantage. The core rule, a storm of 1d4 days, is a
  setting in the new **Overland** settings window. A storm makes normal
  terrain difficult, and a storm in a harsh climate makes every hex
  impassable. The first needs the terrain costs from the GM Guide's rules
  data and the second its climate table; the storm card says only what the
  imported rules give a storm. Macros and Shadowdark Extras roll it with
  `game.shadowdarkEnhancer.overland.rollWeather()`. (#230, #264)
- **Encounter checks.** **Start day** sets the day's four encounter checks:
  two by day, two at night, each at an hour rolled on a d12 and whispered to
  the GM. The chance is 1 in 6, or 2 in 6 when pushed. A move whose clock
  passes a check's hour rolls it at that hour, on the table the book intends
  for the party's hex. A hit stops the clock there until the GM presses
  **Continue**. `game.shadowdarkEnhancer.encounter.check()` now takes a
  threshold, a hex and labels. (#232)
- **Forage and camp.** **Forage** sends each character's player an INT check
  (DC 12, or 18 when harsh); a success adds a ration. It happens once a day,
  never on a pushed day, and not in a harsh storm. **Make camp** puts carried
  lights out (they keep their time), runs the clock to dawn with the night's
  encounter checks, and feeds everyone when the camp is made: one ration, two after a harsh
  night, and 1 CON damage for anyone without. Then it rolls the new day's
  weather. A Shadowdark Extras party hands the rations to Extras' camping rest
  once Extras offers it. When a season turns with the party on a deep-tunnels
  hex, each member makes a DC 12 CHA check or takes 1d4 CHA damage. (#233)
- **The Travel panel.** While travelling, the clock bar's travel plate shows
  the hexes left, and its Travel panel the season and climate, the day's
  budget, and each member's rations and forage. Players get a Forage button on
  their own characters. The GM also sees the check hours and the day's
  buttons, which players never do. (#234, #253)
- **Travel works before the rules data is imported.** Pressing **Start** opens **Start day** at once, and its **Hexes today** takes the day's hexes
  when the Rules Data has no hexes per day yet (it lists the ones it has).
  Before, Start day refused, and every move of the token then bounced. (#231)
- **The sky on outdoor scenes.** The hex map, and any scene set to **Follows
  the sky** in Scene Configuration's Environment tab, darkens with the clock.
  It is 0 by day, and it eases between day and night over the four hours
  around sunrise and sunset — an hour before each to three hours after — to
  a night the moon lightens. The hex map only darkens to a readable tint.
  Stormy weather shows as Foundry's rain storm, or a blizzard
  in the cold. The Isles of Andrik keep their Midnight Sun and Long Dark.
  Locked scenes and a weather effect you chose are left alone. It needs no
  other module. (#235)
- **Rules data.** A new **Rules data** window under Configure Settings holds
  the Western Reaches tables you look up rather than roll: terrain costs on
  foot and by boat, terrain types, hexes per day, hex visibility, each
  region's climate by season, and each settlement's carousing and
  warband-recruiting limits. **Import from GM Guide** fills them from your own
  GM Guide and Player's Guide PDFs and shows you any change to what you
  already entered before it writes it. Without the books you can fill every
  table in by hand; nothing from the books ships with the module. Macros read
  the tables through `game.shadowdarkEnhancer.rules`. (#195)

#### Time

- **Seasons, sunrise and the moon.** The module reads Foundry's world clock
  for the season, sunrise and sunset, and the moon's phase. A Myre Swamp hex on a new-moon night rolls the book's
  *New Moon* column, and Session Recap entries record the in-game date and
  time. Macros and other modules read it through
  `game.shadowdarkEnhancer.time` and a `timeAdvanced` hook. See
  *Random Encounters → Time*. (#227)
- **Move the clock off duty without burning torches.** Advancing the clock
  three days for downtime used to burn every lit torch for those three days,
  and the system deletes a torch that runs out.
  `game.shadowdarkEnhancer.time.advanceOffDuty(seconds, { reason })` puts out
  every torch, lantern and candle the PCs have lit, posts one chat line naming
  them, then moves the clock. Each light keeps the time it had left, and the
  players light them again when play resumes. Light spells and lights dropped
  on the map still burn. It works from any GM's tab, and with light tracking
  off it simply moves the clock. If two GM tabs are both burning light
  sources it refuses and names them. See *Downtime → Moving the clock for
  downtime*. (#228)
- **Downtime takes time.** Starting a downtime session rolls 2d6 once for the
  whole group: everyone is busy that many days, fed and lodged in town. The
  card and every player's window show it. Ending the session, once anyone
  has rolled, moves the clock by those days off duty: lights out, no rations,
  weather or encounter checks. A session nobody rolled in passes no time.
  Downtime won't start while a carouse is under way in Shadowdark Extras, and
  Extras won't carouse during downtime. Extras reads it through
  `game.shadowdarkEnhancer.downtime.isOpen()`. (#198)

#### Hex maps from your own print

Everything here reads your own book and your own map image in your browser.
No map, region shape or book text ships with the module. The *Hex Maps* wiki
page walks through it in order.

- **Hex map from image.** Importer Hub → Tools → **Hex map from image**: pick
  the map file and the module finds the printed hex grid on its own. It shows
  the grid over the print to confirm (and checks the four corners itself),
  copies the image into the world's `hex-maps` folder, and creates a scene
  whose grid sits on the print. It also reads the print's thick region
  borders, so once the book's key locations are in, every hex knows its
  region, not just the keyed ones. The half cells under the print's frame are
  left out. (#169)
- **A book's key locations in one press.** Importer Hub → Tools → **Key
  locations** reads a whole hex key out of your own PDF. For each region it
  takes the keyed-location table and the write-ups that follow it, and files
  the region as a journal entry with a page per keyed hex: the book's full
  entry, rejoined into paragraphs. The Game Master's Guide to the Western
  Reaches files 270 keyed hexes across 15 regions. A second run updates the
  pages in place, matched by hex number. For a book without a page map, or
  your own crawl, paste the hex key into the Importer Hub and press **Create
  hex pages**; references to other hexes become links. (#169)
- **Keyed locations on the map.** **Pin on [scene]** in the Importer Hub, or
  **Pin keyed hexes** in the Hex Tagger, puts one map note on each keyed hex's
  printed hex that opens its journal page. Settlements get a house, city or
  castle icon. **(every crawl)** in the hex-key picker pins a whole book at
  once. Pinning again moves the notes instead of adding more. (#169)
- **The Hex Tagger: terrain for every hex.** Importer Hub → Tools → **Hex
  tagger**. **Legend** groups every hex by its printed glyph into cards,
  biggest first. Name the ones you recognise and **Apply legend** tags them
  and classifies the rest: on the Western Reaches print that is 32 cards
  instead of 120 sheets of hand tagging. Coasts are worked out from touching
  water. The hexes the classifier is least sure of wait on a review sheet,
  least sure first, and are ringed on the map. **Show tags** draws the tags on
  the scene, and clicking a hex edits it. **Brush** retags whole patches with
  a drag, and **Undo last stroke** puts them back. **Regions** and **Encounter
  zones** show each hex's region, and whether a wandering check there would
  find a table. Clicking a hex on the region view corrects its region, one hex
  or a whole enclosure. **More → Start from a map you have done** carries your
  hand tags to another scene of the same print. **Import** takes tags as CSV
  or JSON, and **Export** saves them as JSON. Macros can ask
  `game.shadowdarkEnhancer.hexMaps.regionOf(1403)`. (#169)
- **Play on the publisher's print, with the Extras hex tools on top.** The Hex
  Tagger's **Send to Extras** puts each hex's terrain, region, zone colour,
  name, description and settlement on the map you tagged, with its river, path
  and coast as features. Shadowdark Extras takes the print on as a hexcrawl
  and paints nothing. The publisher's art and your pins stay, and Extras'
  tooltip, hex explorer, fog and coordinates work on the print. No two
  touching regions share a zone colour, and the colours come from Extras' own
  palette. Sending again updates the records in place and leaves alone what
  the players discovered and any dungeon you added in Extras. A tagged hex's
  terrain is the tagger's: one whose tags name no ground (coast alone) clears
  the terrain Extras holds for it, whether an earlier send left it or you
  typed it there, so give the hex its ground in the tagger. A hex you never
  tagged, or whose tags you cleared, keeps its terrain (#264).
  It needs a
  Shadowdark Extras with `hex.adoptHexcrawl`
  ([shadowdark-extras#147](https://github.com/DimitroffVodka/shadowdark-extras/issues/147)),
  and 6.15.0 or later for the zone colours. The painted build moves to **More
  → Build painted map**. There, the reference tile's **Use the print as the
  map** lays the print over the painted hexes, so one scene holds both.
  **Download dataset** saves the same data as JSON. (#169, #175, #196)
- **Encounter checks roll for the party's hex.** On a tagged hex map the
  check reads the hex the party's tokens stand in. With the region's
  *Encounter Zone* tables imported, a hit rolls the region's column for that
  terrain. A forest with a river through it rolls Forest, a hex that is all
  river rolls River, and a coastal hex rolls Coast where the region prints
  one. Day and night columns follow the world clock (night is 18:00 to
  06:00). N./S. columns split the region's rows in half. A *New Moon* or *Full
  Moon* column takes over on its night. The column names a category (Beast,
  Land), and the roll carries on to the region's table for it, Tal-Yool
  Jungle's day or night table by the clock; the card says which table it
  used. Without those tables, **Tables by terrain** in the Encounter
  right-click menu gives each terrain a roll table of your own. The chat card
  names the hex and the column it rolled. A hex with no table, or a party off
  the map, falls back to the active table. `encounter.tableForHex()` gives
  other modules the same table. (#169, #197, #262)
- **Points of interest during hex travel.** The GM Guide marks some rows of
  each region's zone tables "Point of Interest if during hex travel". When a
  travel check hits one of them, the roll goes to the region's *Points of
  Interest* table instead of an encounter, and the card says so. The same row
  on a camp's check is still the encounter it names. If the Points of
  Interest table isn't imported, the card names it. (#273)

#### Modes of Play

- **A Modes of Play window.** A new window under Configure Settings holds the
  optional rules from the core rulebook (p. 111) and Hard Luck from the Game
  Master's Guide to the Western Reaches (p. 30). Every rule is its own
  switch, so one rule of a mode can run without the rest, and each mode has a
  switch for all of its rules. The system's Pulp and Momentum settings and
  Shadowdark Extras' Grinder settings show in the same window. See the new
  *Modes of Play* wiki page. (#178)
- **Blitz: light timers last 30 minutes.** Lighting a torch or lantern sets
  it to 30 minutes left (less if it already had less), however it is lit, and
  a light spell lasts 30 minutes. A torch's own maximum is untouched, so its
  sheet can read "30 of 60 minutes", and turning Blitz off leaves no torch
  short. Shadowdark Extras' camping campfire keeps its 8 hours. (#179)
- **Hard Luck.** *No luck rerolls with luck-granting effects* refuses a luck
  reroll of any roll made with Bless, a Bard's Inspire, Trance or a Seer's
  Omen, so luck can't be spent to earn more luck. *No luck rerolls on
  critical failures* uses the system's own critical failure, so an effect that
  widens the failure range counts too, and never refuses a damage reroll.
  (#186)
- **Hunter: XP for defeated monsters.** Ending a combat pays every character
  who was in it XP for each monster still down (marked defeated, or at 0 HP;
  friendly and hidden ones don't count): half its level, rounded down, and 1
  for a level 1 monster. It is one Party XP card per
  combat, with the usual "ready to level up" marker and a Session Recap entry.
  Monsters killed outside a combat aren't counted. (#184)
- **Chaos: initiative is rerolled every round.** Every combatant rolls
  initiative again at the start of each round after the first, with the
  system's own roll and any advantage, and the turn goes to whoever is now on
  top. One chat card per round lists the new order, leaving hidden combatants
  off. Dice So Nice stays quiet for these rerolls unless you tick its option.
  While the system's clockwise initiative is on, Chaos does nothing and says so
  once. The round's turn events wait for the new order, so every combatant
  starts one turn a round and the new top's is the first. (#180, #259)
- **Pulp: session luck, luck crits and forced rerolls.** Three rules, each its
  own checkbox. **Start New Session** when a crawl starts gives every player's
  character 1d4 luck tokens and posts one card with the rolls. Once an attack
  hits, its owner gets a **Luck: critical hit** button on the card. A player
  who can see a GM's roll gets **Luck: force a reroll**, and the card says who
  forced it. Both spend one luck token, and the GM's client checks and spends
  it, so a token is never spent without the effect. (#185)

#### Dying and stat damage

- **Dying and death timers, with Deadly and Fatality.** A character at 0 HP,
  from damage or a sheet edit, is dying. It gets the Dying status, and on its
  first turn a death timer of 1d4 + CON modifier (minimum 1), rolled by its
  player. It rolls a d20 at the start of each turn after that and rises at 1 HP
  on a natural 20. When the timer runs out it is dead, and its turn is
  skipped. Out of combat the
  timer runs on crawl rounds. Another character stabilizes it with a DC 15
  Intelligence check from the Dying badge on the Crawl Strip, and healing above
  0 HP clears it all. Deadly (a timer of 1, stabilizing at DC 18) and Fatality
  (0 HP is death) now work, and an option hides the timer from players. Class
  features, training and monsters change the rule through a small set of
  Active Effect keys, already on the Gladiator, the Heath Witch and the
  Ancient Ritual. It is off while Shadowdark Crawl Helper is active. See
  *Dying and Death Timers*. (#181)
- **Stat damage is tracked.** Damage to STR, DEX, CON, INT, WIS or CHA is one
  line per ability in the character sheet's Effects tab, such as *2 STR
  damage*. The score and its modifier drop, and the line is gone when healed.
  A character whose CON reaches 0 from it dies. Other modules drive it through
  `game.shadowdarkEnhancer.statDamage.{apply, heal, of}`. From the Shadowdark
  Extras release that adds it
  ([shadowdark-extras#149](https://github.com/DimitroffVodka/shadowdark-extras/issues/149)),
  Extras' rest heals it all, or 1 per ability in Grinder Mode. (#182)
- **Monster attacks apply their stat-damage riders.** A monster hit whose
  attack text, or the feature it names, says *1 STR damage* lowers the
  target's STR, with the amount rolled in chat. A rider behind a save (*DC 12
  CON or 1d4 STR damage*) asks the character's player to roll the save and
  applies only on a failure. Works without Shadowdark Extras. (#183)

#### Quests and training

- **Rumors, never twice.** **Tools → Between sessions → Rumors** gives rumors from
  the GM Guide's tables: troubles the party hasn't heard of first, then the
  region's table and Rumors in the Reaches in turn. A row given once is never
  given again, a hand-rolled one included; Reset on the table's sheet frees
  them. Everything heard goes into a **Rumors Heard** journal your players
  can read, with the in-game and real date and who heard it, and into the
  Session Recap. Each rumor can be promoted to a quest. See *Rumors*. (#190)
- **The Trouble tracker.** The GM Guide's "Fragile Civilizations": every week
  start the world clock passes runs one check, at 1-in-6 growing by one each
  quiet week, and **Check for trouble** in the Journal sidebar runs one by
  hand. Trouble stirs in a real settlement picked from the imported key
  locations (rerolling the kind when the region has none), with its type and
  urgency rolled on your imported tables. Each trouble is a GM-only page with
  its countdown, and the GMs get a whisper as it moves from weeks to days to
  hours to happened. **Promote to quest** puts it in the Quest Log, and
  completing that quest resolves it. See *Trouble Tracker*. (#193)
- **A Quest Log.** Press **Alt+Q**, or **Quest Log** at the foot of the
  Journal sidebar. Each quest is a journal entry in a *Quests* folder, with a
  page your players can read and a GM notes page they can't. Quests are
  Hidden, Available, Active, Completed or Failed, and come from you, a rumor,
  a trouble or a trainer. Give one objectives to tick off and rewards: XP,
  renown, items dragged onto it, a training benefit. Marking it Completed asks
  you to confirm who gets what, then pays it once: XP through Party XP, renown
  through the ledger, items onto the sheets you pick. A quest can be personal
  to characters, assigned to a Shadowdark Extras party, and jump to its hex's
  map pin. Players get the log read-only. See *Quest Log*. (#189)
- **Regional Training.** The Crawl Bar's **Tools** menu → Between sessions → **Training** opens the Western Reaches' 21 trainers, grouped by region. Pick a
  character and a trainer, see the four benefits with those already taught
  struck through, and roll the trainer's d4. The benefit lands on the
  character as a Talent. Effects and one-time actions (permanent HP, renown
  through the ledger, an ability reroll, a granted item) are applied where the
  module can; otherwise the Talent carries the book's own line. "Once each" is
  enforced from the character's Talents. **Add to Quest Log** turns a
  trainer's task into a quest, and completing it offers to open Training on
  that trainer for the roll. The trainers import as journal entries from your
  own GM Guide PDF.

#### Importing from your books

- **The Game Master's Guide to the Western Reaches.** The book is now its own
  source (Tools → Source PDFs), with 103 rows covering its roll tables: every
  region's rumors, encounter-zone and encounter grids and points of interest,
  the six terrain d100s, Rumors in the Reaches, the Trouble in… tables,
  Tal-Yool and the City of Masks, all 21 trainer benefit tables, and Wendel
  Types. A grid row imports as one table per printed column, so one press
  gives you the whole page: 198 tables from the 103 rows. Its bestiary
  (pp. 284–309, 90 statblocks) imports as its own Monsters row.
- **Reprints import from whichever book you own.** Content printed in two
  books is one row carrying both citations. It grabs from whichever PDF is
  linked and counts as imported whichever book it came from, so a dual-source
  class no longer demands the Western Reaches PDF when you only own the zine.
  A reprinted creature also takes the token art and creature type already
  reviewed under the Cursed Scroll that printed it first, where every book
  agrees: 56 of the GM Guide's 90 monsters get their art that way. Twelve that
  print in the GM Guide first now ship reviewed art of their own, from
  Badgerling to Thunderbird.
- **Chapter to journal.** Importer Hub → Tools → **Chapter to journal** turns
  any range of printed pages from a linked PDF into one readable journal,
  split into pages at the book's headings, with its paragraphs rejoined and
  page numbers dropped. You see the pages before anything is written. Running
  it again updates the journal in place and keeps pages you added. Presets do
  the Western Reaches City-States (GM Guide pp. 16–27, each city linked both
  ways with its key-location hex page) and the City of Masks holidays
  (Cursed Scroll 6, pp. 46–47). A `holidays` API gives each holiday's place,
  the day it falls, its carousing effects and its garb questions, for
  Shadowdark Extras' carousing window. Maytide, the Duke's Ball and the Night
  of St. Anton fall on May 1, June 21 and September 22 of the world calendar,
  and Lastmoon on the year's last full moon. (#191, #194)
- **Type of Trouble rolls its nested table.** Every row of the GM Guide's
  Type of Trouble (p. 49) prints a second roll, and rolling the table used to
  hand you that whole list. Importing it now also creates one table per row,
  on the die the row prints, named after it ("Type of Trouble: Monster
  horde") and filed beside it. One roll posts the type and a result from its
  table. If your world already has Type of Trouble, import it again and
  choose **Replace**. (#188)
- **Caught in Danger!, and Random ancestry by population.** The importer knows
  the GM Guide's *Caught in Danger!* (p. 33) and the Player's Guide's
  *Ancestry (Population)* d100 (p. 14). A new Character Builder setting,
  **Random ancestry table**, takes a roll table. When one is set, the Ancestry
  step's Random rolls it and picks the ancestry the result names, so random
  characters follow the setting's population odds. If the result matches no
  ancestry in the world you're told, and Random falls back to each ancestry's
  weight. (#187)
- **You're told when an update gives you something new to import.** When the
  module version changes, the active GM is asked once whether they want to
  see what's new. The Manage tree gains a **New (N)** filter and a **new** tag on
  each row you haven't imported, so **Not now** leaves them there for later. A
  world importing for the first time is told nothing.

#### And the rest

- **Warband units.** A new actor type, **Warband**: a Shadowdark NPC with a
  Warband tab for its commander (a player character dropped on it), the
  commander's allowance by hit die across all their warbands (2/2, 4/3 or
  6/4), the 18 upgrades once each, and the commander's CHA for morale.
  **Make a Warband**, in the Actors sidebar's right-click menu on a level 1–5 NPC, makes one from a copy: level
  doubled, 8 HP a level plus CON, one attack a round, +1 attack and spell
  bonus a level gained, damage dice tripled. Its HP is fixed: placing one of
  its tokens, with Shadowdark's HP roll on placement on, sets the max but never
  heals it. Quick upgrade ticks all stick, and two warbands can't both take
  their commander's last slot: every warband change is made by one writer, the
  active GM. See *Warbands*. (#200, #202)
- **Warband upkeep and healing on the world clock.** Each month start takes
  10 gp a level per warband from its commander's coins, in one card; a
  commander who can't pay leaves it in arrears, and each week after it checks
  morale (the commander's CHA, DC 15, Loyal 9) and may desert: marked, never
  deleted. Every day heals 1d4 (Hardy 2d6), downtime days included, and a
  warband that deserts part way through a long move still heals the days
  before. A charge that fails to save is tried again at the next clock move,
  for that warband only, and never taken twice; a Pay Arrears that fails
  takes nothing, so it can simply be pressed again. A payment that can't be
  confirmed either way is whispered to the GMs to settle by hand. A payment
  a GM's client was lost in the middle of (marked paid, its coins never
  confirmed) is checked against the commander's purse when the GM starts up
  and before the next clock move, Charge a Month or Pay Arrears: taken, it
  stands; not taken, it is owed again and charged once; anything else is
  whispered to the GMs, and no gold is taken by the check itself. Changing a
  commanded warband's upgrades means a week of retraining. A copy of a
  warband starts with no arrears, desertion or upkeep record, and the warband
  writer itself refuses a compendium PC as commander, a PC the sender
  does not own (only a GM may name another player's), and any odd payload. The
  upkeep and Pay Arrears themselves take gold only from a commander one of the
  warband's player owners also owns, so a commander written straight onto the
  warband by its owner costs another player nothing. (#204)
- **Warbands in mass combat.** A warband with its commander in the fight takes
  the commander's initiative and turn: its card rides after the commander's
  on the Crawl Strip, and the turn passes it by. Morale is automatic: falling
  to half HP, and every hit below it, checks d20 plus the commander's CHA
  against 15 (Loyal 9), with advantage while the commander leads it; a
  failure rolls a rout, 3-in-6 (Withdraw 1-in-6), and a rout destroys it:
  no more upkeep, healing, or place in the commander's allowance, until
  Return to Service. With its commander dead it rolls and takes its own
  turn. Its attack cards note the area it fills; splitting its damage is the
  GM's. A warband still retraining its upgrades can't attack. A warband with
  no commander, or whose commander was deleted, checks no morale. A rout is
  never left half done: the warband is marked destroyed even if Foundry
  reports its routed flag failed to save. Return to Service takes a routed
  warband back into the fight: its combatants stop being defeated and its
  token loses the dead status, unless it is at 0 HP. (#203)
- **The book's warbands and what upgrades do.** Importer Hub → Manage →
  Monsters → **Warbands** imports the Player's Guide's eight stock warbands
  from your PDF as warband units, with their talents, in a Warbands folder.
  Armor Upgrade (+1 AC), Tough (+15 HP), Training (+1 to attacks) and Weapons
  Upgrade (one more damage die) change the sheet when ticked and change back
  when unticked. Each upgrade shows its book text on hover, read once from
  the PDF. An attack added later takes the upgrades already ticked, and if an
  attack's change fails to save, the next tick puts it right. An NPC with a
  stock warband's name doesn't stop that warband's import. (#201)
- **Recruit a warband, a downtime activity.** In the Downtime window, pick a
  warband of your character's level or lower (the stock ones or any warband
  the GM made that no one commands) and roll CHA against 10 plus its level.
  On a success a copy of it is made under your character's command, owned as
  your character is; on a failure nothing is made. The settlement caps the
  level, from the Recruiting limits in Rules data (village, town, city,
  city-state): it is read from the keyed hex the party stands in, and the GM
  can choose another settlement, or none, in the window. A character already
  at their warband allowance can't recruit, and is told so. Works in a table
  session (players pick, then roll their own dice) and in the GM's solo mode,
  and is logged like any downtime attempt. The window lists the warbands a
  character commands, with a link to each sheet, where retraining is. (#205)
- **Encounter check frequency.** Right-click the Crawl Bar's **Encounter**
  button: **Check Frequency** runs from **1** (every crawl round, the default)
  to **10**. The count runs from the last check, automatic or manual, so a
  change mid-crawl takes effect from where you stand. The manual **Encounter
  Check** still rolls whenever you click it and restarts the count. API:
  `api.encounter.getCheckFrequency()` / `setCheckFrequency(n)`. (#171)
- **The module notices when your browser is running an old build.** After an
  update a browser can keep running the previous version's code with no sign
  of it. When a GM loads a world on a stale build, the module says so and
  offers **Reload now**, which replaces every cached script of the module,
  including the lazily loaded ones a plain reload would leave stale.
- **Characters the Character Builder makes remember where each item came
  from.** Every talent, spell, class ability and gear item it creates now
  carries its compendium link, which the builder did not record before. Nothing
  changes on the sheet; it lets a later feature recognise the items of a
  character built from now on. (#168)
- **A dry run for editing an existing character.** In the console,
  `game.shadowdarkEnhancer.charBuilder.describeActor(actor)` lists what the
  Character Builder would load from a character (abilities, gear, spells, what
  it can't identify) and what it would leave alone. It only reads. The builder
  can't edit an existing character yet. (#168)
- **Groundwork for editing an existing character safely.** The Character
  Builder now has the planner that will decide what Finish changes on a
  character it opened: only what you touched, checked against the character as
  it is now, deleting only items you removed and never a talent, class ability
  or effect. Nothing uses it yet, so nothing changes on any sheet. (#168)
- **Scavenger ignores the Character Builder's edits.** Removing a torch or
  potion through the builder is an edit, not a used item, so it no longer rolls
  Scavenger or hands the item back. Nothing calls the builder that way yet. (#168)
- **Groundwork for saving edits to an existing character safely.** The
  Character Builder now has the step that will apply a Finish to a character it
  opened: it adds new items first, then changes quantities, then the sheet, and
  removes items last, checking the character after every write. A write that
  errors after it already saved is not repeated, so a retry never doubles an
  item, a change another module blocks is reported instead of lost, and a
  Crawling Kit that lands short is reported. Two Finishes running on the same
  character at once are refused. Each Finish is measured from the character as
  the builder opened it, so the builder re-opens from the character after every
  Finish. Nothing uses it yet, so nothing changes on any sheet. (#168)
- **The builder's existing-character check works for players on a LAN address.**
  Reading a character into the Character Builder no longer fails on a plain
  http connection (the console dry run `describeActor` threw there), and an
  item stack spent down to 0 stays a stack of 0 instead of reading as 1.
  Nothing else uses it yet, so nothing changes on any sheet. (#168)
- **The Character Builder can edit an existing character.**
  `game.shadowdarkEnhancer.charBuilder.open({ actor })` (API or a macro; no
  button yet) opens it on a character a GM or owner picks. **Save Changes**
  shows what will change in plain words (old and new values, items added and
  removed, quantities, coins, and how many things are kept as-is), saves a
  backup of the character, writes only what you changed and reloads the
  builder from the character. Talents, class abilities, effects, luck, XP and
  hit points are never touched. New gear is paid from the character's coins.
  `charBuilder.restoreBeforeImage(actor)` puts the character back as it was
  before the last save. (#168)
- **Groundwork for the Character Builder's steps on an existing character.**
  Opened on a character it already knows, the builder's steps now behave for
  one: abilities are typed as stored (never reset by point buy or the standard
  array), ancestry and class are shown but locked, talent rolls, bonus rolls and
  language choices are not asked again, languages, hit points and coins are shown
  as the character holds them, gear it already owns stays separate from new
  purchases (two Torches stay two, only new items cost coins), and the Preview
  lists what stays as-is. Typed abilities are rounded to a whole number of 0 or
  more. Nothing opens the builder that way yet, so nothing changes on any
  sheet, and a new build looks exactly as before. (#168)
- **A safety net for editing an existing character.** Before the Character
  Builder writes to a character it can save a before-image of it (abilities,
  alignment, background, deity, coins, languages, name, art and every item), and
  `game.shadowdarkEnhancer.charBuilder.restoreBeforeImage(actor)` puts the
  character back: deleted items return with their ids, changed fields go back,
  items added since are removed, and Scavenger does not roll. GM or owner only;
  no button and nothing calls it yet. (#168)

### Changed
- **Holy day text, bastion upgrade effect lines, bastion rules and type text, and three treasure tables no longer ship.** The calendar's line on each holy day, the bastion upgrades' effect lines and the rows of three Cursed Scroll treasure tables were copies of the books' text inside the module. The holy days' lines are now read from the Player's Guide's Holy Days tables (the world-load filing does it once a session while one is missing, and a GM gets a **Read holy day text** button on a holy day with no line); the upgrades' lines from its upgrade table, with a **Read upgrade text** button on a bastion's Upgrades tab; both are kept in a world setting every client reads. The three tables are recognised from the rows your own import produces, by a fingerprint of the row rather than shipped text. Until the text is read, a holy day shows its name, god and date, and an upgrade its name and cost. `bastion.upgrades()` still returns `effect`, now the text read from your PDF and empty until it is read. The Bastion sheet's rules paragraph and the four type descriptions are gone rather than read (the Player's Guide prints them), a monthly disaster's log and chat line names the outcome with its numbers instead of the book's sentence, and `bastion.types()` no longer returns `blurb`.
- **The Cook's meal gives temp HP instead of raising HP over the maximum.** A fed, rested Cook's character used to read 5/3, and the first hit from a source the meal did not cover pulled it back to 3. The meal now gives two temp HP for one world day and HP stays at 3/3. A meal already eaten when the world loads is moved into the pool once, with its unspent points and its expiry.
- **Tools no longer lists Forage.** Foraging happens by itself on the day's first move, so the Crawl Bar's Tools menu drops its Forage entry and the dialog behind it. The **Forage** button beside a traveller in the travel panel stays, for anyone it missed.
- **Carousing has its own tab on the Party sheet.** It used to sit behind a Camp / Carouse switch at the top of Travel; Travel is now Camping alone and Carousing is the tab beside it. `carousing.open` opens the sheet on that tab, and **Carousing** is now in the Crawl Bar's Tools menu under Between sessions.
- **River, path and coast are always shown to players.** The Hex Data window no longer has a "Disclosed to players" box beside each line feature; a hex a player can see shows its river, path and coast, and a record that had one stored as hidden shows it too. Other features (dungeons, towns) keep their own Disclosed box.
- **Where the Enhancer and Extras both have a feature, the Enhancer wins, and nothing has to be switched off.** Hex fog, the hex coordinate labels, the hex hover card and editor, and Carousing now run whether or not Shadowdark Extras' own version is on; before, each stood down until you turned the Extras feature off by hand. `game.shadowdarkEnhancer.owns('hex.fog', scene)` and `owns('hex.tooltip', scene)` say so, and Extras defers to them (shadowdark-extras#204). The one-time overlap notices are gone. Extras' fog still runs on a scene the Enhancer has not adopted, and Extras' Map Coordinates steps aside only where your Show hex coordinates is on for a scene the Enhancer has numbered. The hex hover card and the GM's hex window are now called **Hex Data** (Hexplorer is another module's name).
- **Hex travel days start themselves, and a normal pace forages by itself.** Travel start opens the first travel day on the standing pace (the same as pressing Start day, weather first); Start day shows on the Crawl Bar only while no day is open, and after a camp it is how the next day starts. Anyone at the table whose character travels can switch Normal and Push in the Speed step before the party moves (it was GM only); after the first move the choice waits for the next dawn, as before. The day's first move at a normal pace rolls the INT forage check for every traveller at once, rolled for them with no prompt (DC 18 in a harsh climate, none on a pushed day or in a harsh storm); the Forage button is still there for anyone it missed. Pause the game to stop the players moving. A party with no hexes per day set still has to be started with Start day.
- **On a hex map, Start means travel.** The Crawl Bar's one Start button begins overland travel on any scene with a hex grid, and there is no separate Travel button. A crawl you started in a dungeon and carried onto a hex map becomes travel when you press it, with the Session Recap carrying on; pressing it with nothing running asks to track a session, as a crawl's Start does. When the table's active scene stops being a hex map, travel turns back into a crawl. Looking at another map as a GM does not end the journey.
- **Walking the hex map is slower and no longer stops at every hex, and the clock and the light move smoothly.** On every screen the bar's dial turns and its time ticks over frame by frame with a walk and with a night's time-lapse, and each screen darkens or lightens the sky itself as it goes, instead of the GM writing the darkness to the scene several times a second (it is written once, when the clock stops). A night in camp now takes about eight seconds instead of under three, so the dusk falls and the dawn lifts where you can see it, and the camp window folds away while the night runs and opens again at dawn with the results. A clicked route walks its hexes in one unbroken stride (each hex used to wait for the GM to finish its clock and fog before the next began), a normal hex takes about a second and a half instead of under one, and the fog lifts as the party walks in. The sky's darkness steps, which every walk and every night's time-lapse write several times a second, no longer redraw the hex fog, the hex numbers or the Hex Tagger overlay on every screen; on the Western Reaches map each redraw cost up to a tenth of a second.
- **The clock HUD's sky is a half disc, with its pieces moved to where they read.** The dial is now a true half circle under the season band, about 1.5 times bigger, with an hour ring of ticks. Sunrise and sunset are badges that ride the ring and turn with the disc (hover for the time) instead of a line of text, and the star under the disc is the hour now (hover for the time). Today's weather moved out of the dial into the season band, beside the season. The region and terrain are written straight across the disc, shrink to fit and wrap when long, so a name like Sablewood Forest no longer spills out of its box. The date sits in the middle of the bar with the tools either side, and the hide-the-sky chevron is a small dim one beside it. While travelling, "Hexes: 0 of 4 left" is now a counter: how the party travels, then movement points left over the day's total, with a double chevron when pushing. A held encounter lights the plate (its tooltip says the travel clock is stopped and to press Continue, so the separate Stopped tag is gone) and no open day reads a quiet dashed "No day".
- **Each party keeps its own map of the hexes it has found, so a table can run several groups on one map.** Travel and dawn reveal what the travelling party sees, and a player sees the hexes of the parties that have one of their characters, not another group's. The GM sees the map of the party they have selected (else the one travelling), and the Hexplorer's reveal boxes change that party's entry. A first-entry roll table fires once for each party. Hexes revealed before this change stay known to every party, so no existing map is lost. Start travel now asks which party travels when more than one has a token on the map, or when several exist and none is on it, and starting travel with a different party opens a fresh travel day (its day, hexes spent, forage, camp and encounter checks start over; the weather stays).
- **A GM's click on a hex no longer pins the hover card; a double click opens the Hexplorer.** The pinned card and its Edit this hex button are gone for the GM (players keep the card, since their journal links are in it). With the tag picture up, a single click opens the on-map editor a third of a second later, so a double click can take the hex to the Hexplorer instead.
- **The hex tagger stars only its own book's keyed hexes on a map the importer made.** Another book's keyed hex that shares a number (a Cursed Scroll 5 location on a Western Reaches hex) is no longer starred or offered there.
- **The sky's twilight is a soft four-hour ease (Ember's measured cosine curve).** The light
  used to move over a one-hour linear ramp after sunset and before sunrise; it now eases over
  the four hours around each sun event — from an hour before sunrise or sunset to three hours
  after. At a full moon the hex map's dim window moves from about 18:45–05:15 to about
  19:40–06:20: dimming begins at 17:00, and the map is fully bright by 09:00. Dawn, dusk and
  everything the rules read from them are unchanged. (#389)
- **The Hex Tagger says what each button does.** Every button on the Map and Data tabs has a sentence beside it, and the buttons are grouped by job: Set up this map, Tag by hand (Brush), Auto-tag (optional: Read the map, Legend, Classify), Show on the map and the book's keyed hexes on Map; Use this map, Back up and share, Other tools and a Danger zone (Clear) on Data. The Sheet no longer opens with four lines of accuracy figures; they moved to the bottom of Settings under Auto-tag accuracy, where Ring at is still one click. Settings explains the anchor hex, the map size, the top-row frame and Sensitivity. "Hex key" is now "Keyed hexes from the book", with a line saying it pins one note per keyed hex and which crawl it pins from.
- **"These are not all the same" on a Legend card asks about the pictures you were shown.** The opened card now starts with the card's own four pictures, so the hexes you flagged are among the eight you name, and an even spread across the card fills the rest. Before, it asked about eight hexes spaced through the card and could skip the ones you were looking at.
- **The import wizard's Terrain step is only for the Western Reaches map.** The other five hex maps (The Gloaming, The Djurum, Isles of Andrik, The Black River, Morzomotha) are drawings with a hex grid laid over them, so the same land looks different from hex to hex and the Legend's cards come out mixed. They are still set up, numbered and pinned; their Done row says naming the terrain is optional and keeps the "Name the terrain" button. Running the wizard again says the same on a drawn map that is already set up.
- **Stabilizing a dying character needs close range.** The book's first aid reaches 5 feet; the helper must be adjacent to the dying character (about 5 feet; a larger token counts from its edge), or the check is refused with a note before it rolls. With no token to measure, the table decides as before.
- **The Crawl Strip no longer shows a row of status-condition icons on each card.** The Dying badge and the light badge stay.
- **The Merchant window's Log and Settings are tabs in the tab bar** instead of two small icons in the header, and the Make Shop Available and Close Shop buttons stay at the bottom of every tab for the GM, so you can open the shop without going into Settings first.
- **The Boat sheet header keeps the boat name whole at the default width** (the stats wrap instead), the unused vehicle tabs partial is gone, and the bastion, boat and character builder design-harness fixtures carry the windows' current classes.
- **Character Builder steps have a simpler structure.** Each step has one heading line with a summary of the choice (the ancestry or class picked, the stat method, gold left, the character's name) instead of the two bordered bands; the Class step is two columns with folded sections, the used dice are readable, the ability guides and art actions fold away, and Create Character is the one primary button. The window keeps its black-and-silver look.
- **Boat sheet uses the new design.** A header band (name, hit points, AC, move, passengers), five tabs, and Overview cards for Command, Sinking, Crew and cargo and Properties, with weather folded away; passengers, cargo and siege weapons are rows with icon buttons. It keeps the Shadowdark parchment look.
- **Bastion sheet and panel use the new design.** The sheet has a header band (name, type, AC, hit points, upgrades, treasury), the rooms at work folded under Overview, upgrade cards with icon actions, and a Plan tab whose side card says what to do instead of sitting empty; the panel shows each Bastion as a card with icon buttons. Both keep the Shadowdark parchment look.
- **Rules data styles apply again** (a comment in the stylesheet had lost its opener and swallowed the next rule), and the utility-tool design-harness fixtures carry the windows' current classes.
- **The settings group windows use the new design.** Each group opened from Configure Settings shows its settings in cards (label and hint left, control right), sub-groups as collapsible sections, and a Save footer.
- **Rules Data window uses the new design.** Tabs for Terrain, Travel, Settlements and Climate, the ruleset buttons in the header, and the window now stays on the tab you chose when it redraws (adding a terrain, switching ruleset, importing).
- **Quick Adjust window uses the new design.** The creature and a level stepper in the header, the changes in one card, and Revert, Open creator, Copy and Apply in the footer (the two middle ones show only their icons in a narrow window).
- **Level Guidelines editor uses the new design.** Header band, one card holding the table with a sticky two-row header, and a Cancel / Save footer.
- **Hex Tagger: the Settings tab shows only once the grid anchor is set** (it opened onto an empty panel before), the tab labels show a focus ring for keyboard users, and the hex tools' footer and heading rules no longer depend on stylesheet order.
- **Hex Brush window uses the new design.** The current terrain in a card with previous and next buttons, a tile for each terrain on the map, the hex features as checked chips, and Undo stroke in a footer.
- **Hex Tagger window uses the new design.** A header band with the scene and its tagging progress, five tabs (Sheet, Map, Terrains, Data, Settings) that keep the one you chose while the window redraws, and the Confirm / Apply buttons in a footer on the Sheet tab. The More button is gone; its tools are the Data and Settings tabs.
- **Hexplorer window uses the new design.** A header band with the hex number and terrain, cards for each section, and a Save button in the footer.
- **The loot and shop design-harness fixtures carry the windows' current classes.**
- **Magic Forge, Merchant Shop and Bastion Shop use the new design.** Magic Forge has numbered steps with a live preview and one icon on each spell row; the Merchant Shop has a header wallet, icon buttons for Log and Manage and aligned price, stock and buy columns, and its stock tooltip now says Unlimited from a proper flag; the Bastion Shop has a purse in the header and one grid for its rows. Every action still does what it did.
- **Loot Generator, Loot Setup, Monster Loot Overrides, Forge and Loot, and Party XP use the new design.** Each opens with a header, cards and rows on the shared UI kit, one primary button in a footer, and icon buttons for the per-row actions (Post, Drop and Forge on a loot roll). Every action still does what it did.
- **Design-harness fixtures for the importer windows carry the windows' current classes.**
- **Roll Tables, Adventure Placer and Token Art Manager use the new design.** Token Art Manager has Monsters and Sources tabs and a row count that is right on first open, and the Adventure Placer is a list of locations with place, skip and clear buttons.
- **Importer Hub, Class Importer, Monster Importer, Spell Importer and Item Builder use the new design.** The hub has Paste, Preview, Manage and Tools tabs (Parse opens Preview, Tools is a list instead of a popover), and its preview cards stay open or closed as you left them.
- **Design-harness fixtures for Training, Pit Fighting, the Encounter Roller and the Monster Creator panel match the current window markup and classes.**
- **Encounter Roller and its Monster Creator tab use the new design.** Roll Tables shows the table and the result side by side with icon buttons on each row, Build Table is one row per slot, and Browse NPCs has a filter card beside a sortable table. The creator keeps the creature's core on the left and opens one tab (Actions, Features, Spellcasting, Mutations, Baseline) at a time on the right.
- **Pit Fighting window uses the new design.** The bout is four numbered cards (Offer, Twist, Who steps up, Result) with the rolls and picks on one line each, the foes as chips, and Accept, Decline and Apply result in the footer.
- **Regional Training window uses the new design.** Character and trainer pickers up top, the trainer's emblem and the rolls left in the header, tasks and benefits as numbered rows with square status chips, and Roll in the footer.
- **Downtime's icon-only buttons are labelled for screen readers, and the Session Recap tabs wrap on narrow windows** instead of scrolling the last tab out of view.
- **Quest Log window uses the new design.** The filters sit in the header, one tab per status with a count, then the list and the chosen quest side by side, and the payout confirmation is styled to match in both the log and the Party sheet's Quests tab. Every action is unchanged.
- **Session Recap window uses the new design.** One header with the session name and its numbers on every tab, five tabs, and History moved to a button in the footer. Tables scroll sideways inside their own frame at narrow widths. Every action is unchanged.
- **Downtime window uses the new design.** One header with the pickers and purse, one status card, one accordion per activity (the first open, and your open or closed choice now survives a refresh), book notices folded into one section, and the session buttons in a footer. Every action and rule is unchanged.
- **The Party sheet's Luck and Light marks no longer show the kit's link underline.**
- **Camping and Carousing inside the Party sheet are tidier.** The ration count next to the ham hock now shows what each character still carries after the night is saved, instead of 0; the party name no longer repeats as a title under the sheet header; and the unused gap rule on both bodies is gone.
- **The Luck and Light marks on the Party sheet's member cards now work.** Click Luck to spend a luck token and Light to light or snuff the character's torch, the same as on the crawl strip. Only the character's owner or a GM can; anyone else gets a short refusal.
- **Carousing window uses the new design.** One tier select for the party at the top, one shared-cost line (total, headcount, each person's share), a Joining switch and the result for each character.
- **Camping window uses the new design.** Hairline rows on the shared UI kit, a ration count next to the ham hock icon, a Ready button, and no gold.
- **Carousing: one spending tier for the party, and a shared cost.** The tier is picked once at the top of the window by whoever manages the party (changing it asks everyone to confirm again), and its cost is a group total split between the joining characters in whole gp, any remainder charged one gp at a time to the first in list order. The mask and paper-lantern holiday boxes are gone.
- **The Party sheet is restyled on the shared UI kit.** The emblem takes any hex colour for its tile and its icon, the leader is chosen by clicking a formation slot, Torches join the status strip, member cards show Luck and Light under the portrait with the class on its own line and all six ability scores on one line, the active-effects icons are gone, and the tab row fills its width.
- **Dialogs share one look.** Confirms, prompts and choice dialogs take the kit's title, body and button row (the default button is the filled one), and the dying menu lists its actions as rows with icons. Handlers and default buttons are unchanged.
- **Chat cards use the new look.** The encounter check, encounter result, flavor and loot cards, plus the chaos initiative, session luck, rumors, troubles, rules notice, weather, downtime, merchant purchase, item pickup, forge, parry, dying, out-of-combat initiative, warband note and pit fight twist cards, now read as one family in dark and light. Same data and buttons; the loot card keeps Claim in view and puts Give and Forge behind one more-actions icon.
- **Camping: everyone takes part, and meals use your own rations first.** The Participate box and the "use party rations" box are gone. A meal takes the character's own rations, then the party's. A character short overall is not fed and nothing is deducted.
- **The Character Builder's ability names and descriptions, the Hit Points formula's CON and the Gold step's dice formula now come from the language file** instead of being written into the code, and the Gold step's two inline styles are stylesheet classes. Nothing changes on screen.
- **Token HUD buttons are real buttons.** The rollback-move, pick-up and Quick Adjust buttons, and the prayer icon beside a deity on the character sheet, can now be reached and used from the keyboard and have an accessible name; the prayer icon also appears on both sheet generations without doubling.
- **The Party sheet's header is one compact band.** The boxed "Marching formation" block, with its
  heading and five lines of text, is replaced by a visible **Marching order** switch beside the 3×3
  grid (off: "Moving freely", the grid dims; on: "<leader> leads"). Following never pauses and there is
  no Resume button: it follows while the switch is on, and a member who cannot step stays put. Dragging a portrait arranges the grid,
  clicking one makes it the leader, and Place / Recall is a single pin button. Members, HP, AC and
  level sit under the party name. A party with no members now shows an outlined drop zone on the
  Members tab and a hint under the grid ("Drag characters here to add them") instead of looking dead.
- **Party member cards are two to a row**, with the real portrait, an HP bar with numbers in place of
  the red wave over the portrait, AC / LV / SLOTS / XP chips and the six ability modifiers on one
  small line. Hirelings and mounts omit the character-only chips, as before.
- **A party has an emblem.** The tile at the left of the Party sheet's header is a game-icons.net icon on
  a colour. A GM clicks it to pick from 24 icons and 8 colours, applied live and saved on the Party actor
  (a new `partyEmblem` flag); a party that has chosen nothing wears the lantern in amber. The 24 icons
  ship inside the module (credited in CREDITS.md), so the picker works without the Game-icons.net module.
  The party portrait is no longer shown on the sheet; the Party token's art on a map is unchanged.
- **The Party sheet has a status bar** under its header: **Today** (terrain, weather and hexes left while
  this party is the one travelling overland), **Light** (the burning source with the most time left and its
  minutes) and **Rations** (the party's and its characters' stacks). A readout with no data is left out, and
  the whole bar when there is none.
- **The Party sheet has a Bastion tab**, so players can look at their bastion: its name, type and art,
  AC, HP, rooms used out of slots, treasury, a chip per room and last month's result. One button opens
  the bastion sheet (**Open bastion** for a GM, **View bastion** for players, read-only for anyone but
  the GM). The tab shows only when a bastion that the viewer can see is linked to the party.
- **The Party's Items tab has a Gems box.** Beside the item list sit the Treasury (gp, sp, cp, editable by
  a GM or a party owner) and Gems: the Party's items of the Shadowdark system's Gem type, with each
  gem's quantity and value and the total. Gems no longer appear twice, as plain item rows. The
  Inventory tab is now called Items.
- **The Party sheet has a GM view and a player view.** A player sees every member's stats and the
  same tabs, but
  not Place / Recall, the remove (x) on a member, item and coin editing, or the emblem picker. A tab the
  viewer cannot see (Bastion with none linked) falls back to Members. The party's name is read-only for them.
- **The Party sheet's "Include mounts" option is gone.** Mounts never take a slot in the marching
  formation and never follow the leader: nobody takes a mount into a dungeon. They stay on the
  roster under Mounts and still eat at camp. A party saved with the old option still loads; the
  option is ignored and drops out of the saved party the next time it is written. A mount that an
  earlier "Include mounts" had already placed on a scene is still recalled by Place / Recall.
- **The crawl bar is one row, with a Tools panel.** It used to wrap to two rows of up to
  fifteen buttons, several of them disabled and doing nothing. Now it is one row in every
  mode: a badge, the one action you most likely want next (**Next Round** in a crawl,
  **Start day** or **Continue** while travelling, **Start** with nothing running), a few more,
  then **Tools** and **End** at the right. With no crawl running, Next Round and Combat are no
  longer drawn greyed out. **Tools** opens one labelled panel above the bar: *This travel day*
  (Start day, Roll weather, Start a crawl; travel only), *At the table* (Encounter, Roll
  tables, Loot, Magic items, Merchant), *Between sessions* (Party XP, Downtime, Training,
  Renown, Rumors, Recap, Pit fighting) and *Set up* (Importer, and Bastions once the world has
  one). It replaces the single **Forge & Loot** button, whose tooltip listed ten tools; every
  entry now shows its name. Click outside or press Esc to close it; it works from the keyboard
  (Enter or Down opens it, arrow keys and Tab move, Esc returns to the button). Dropping a roll
  table on **Encounter** still sets the active table (drag it over **Tools** and the panel
  opens), and the encounter menu (check, threshold,
  frequency, tables by terrain) opens from a button beside it as well as on right-click. In
  travel the bar no longer shows Add Tokens (the party token travels), and **Make camp** stays
  on the bar. Right-clicking **Add Tokens** in a crawl still offers **Reset Initiative**, which is
  now also in Tools.
- **The travel badge names the terrain.** It reads *Forest · Fair · 3 of 4 hexes left*: the
  terrain of the hex the party stands in (left out on a map with no terrain tags), today's
  weather, and the hexes left. Hover it for the hex number and its features.
- **The crawl strip is easier to read.** A card waiting for its turn keeps full-contrast
  text and only its portrait dims, so you can still read a name and an HP count. Whose turn
  it is gets a thin gold ring and a gold name. Long names such as "Animated Armor" wrap onto
  a second line instead of being cut off with "...", and the initiative number sits on a
  dark chip at the card's left, clear of the name.
- **The Hex Brush shows the map's own hexes.** A big picture of the terrain you are painting with
  previous and next buttons, and a grid of only the terrains the map's Legend named, each as a
  picture of one of that map's hexes (on the Western Reaches print: the pine, the grass, the
  mountain, the waves) with its name under it. River, Path and Coast are three toggles; "other…"
  still takes any word. The pictures are cut from the map on your own machine, kept in memory
  only, and never saved; until the Hex Tagger has read the map, each tile is a coloured icon
  instead. The terrain list no longer includes settlements, keyed locations or words only
  already painted on the scene. Painting and Undo work as before.

- **Loot for a monster is in the Actors sidebar's right-click menu, not the sheet's title bar.**
  Right-click an NPC and pick **Loot** to set its drop table and chance, as before.
  The button no longer takes up room in the NPC sheet's header.
- **The Character Builder button on a character sheet is just its icon.** The
  words took up room in a header that already holds several buttons, which made
  the sheet hard to use. The person-plus icon stays, and hovering it still says
  **Character Builder**.
- **The Rules Data is a step in the Importer Hub, and the messages that need it
  say exactly what to press.** The Western Reaches lookup tables (hexes per
  day, terrain costs, hex visibility, climate, carousing and recruiting
  limits) were only under Configure Settings, so nothing told a GM they were
  there. The hub now shows a **Rules Data** step under the paste box: each
  table with its book and page and whether it is filled or empty, what waits on
  it, **Import from GM Guide** (the settings window's own import, with the same
  preview before it replaces a value, saved at once) and **Edit Rules Data**.
  **Import everything** ends with it when a book is linked and says so in one
  line when none is. The Settings entry stays. The Start day "Hexes today" hint
  now reads "Hexes per day isn't set. Import it once from your GM Guide:
  Importer Hub > Rules Data > Import from GM Guide. Or type today's hexes
  here." with an **Open Rules Data** button, and a GM (never a player) gets one
  whispered card per empty table per session where travel falls back: terrain
  costs and climate. The storm card that players see no longer tells them to
  import anything. (#299)
- **Any scene with a hex grid is a hex map.** Overland travel, the Start button, the route preview, the travel clock, weather, camp and the sky no
  longer need the Hex Tagger's tags: a map you drew yourself, or one built
  with Shadowdark Extras' hex creator, is recognised. A tag, or the terrain
  Extras records on its hex maps, still gives each hex its move cost and its
  encounter table; with neither, every hex costs 1 point and encounters use
  the active table, which Start travel says once. The clock bar now shows on
  hex maps only, and the Crawl Strip on the other maps only (a combat's own
  display still takes over on a hex map). A 5 ft hex battle map is a hex map
  too, so it has no token light or sight. Square-grid scenes and tagged maps
  work as before. (#298)
- **Importing the Western Reaches ancestry d100 switches the builder to it.**
  When the Character Builder's Random ancestry table has never been set,
  importing "Ancestry (Population)" sets it, and a notification says so. A
  table already set is left alone. A world that imported it earlier adopts it
  once, at the next load, even a copy renamed on import. This is decided once
  per world, so a table you clear stays cleared, even after a reimport. A table
  bundle adopts it only once the whole bundle is in. (#187)

- **Foundry 14 is now the minimum.** The module no longer lists Foundry 13 as
  supported, matching Shadowdark Extras, which already needs 14.
- **Preventing luck rerolls on natural 1s is now off by default, and lives in
  Modes of Play** as Hard Luck's *No luck rerolls on critical failures*. A
  world that ever saved this setting keeps its choice. A world that never did
  stops blocking luck rerolls of natural 1s until a GM switches it on under
  **Modes of Play → Hard Luck**. (#178)
- **Imported roll tables file by the book's own sections, not one pile per
  book.** The pack folders now follow the list you picked the tables from:
  `Roll Tables → Western Reaches GM Guide → Bastion Mountains` holds that
  region's encounters, encounter zone, rumors and points of interest, and
  `→ Training` holds all 21 trainer benefit tables. The same holds for every
  region across the seven books. A section heading no longer makes a
  top-level folder of its own, every book's `Rumors` and `Random Encounters`
  no longer file under **Core Rulebook**, and the pit-fighting suite is one
  folder again. Tables already in your pack keep their folder; re-import a
  book to re-file it.
- **Enhancer reads Shadowdark Extras through Extras' own calls.** **Send to
  Extras** reads what Extras already holds for a map through `getHexRecords`,
  and the Quest Log lists parties through `api.party`, instead of reading
  Extras' stored data directly. An older Extras still works as before. (#226)
- **Delete Encounter on the Crawl Bar now throws the fight away.** It pays no
  Hunter XP, rolls no loot drops and leaves no Session Recap entry, as its
  confirm always said. Until now it did all three, just like **End
  Encounter**, which still does.
- **Every string the module shows now comes from `languages/en.json`**, so the
  whole interface can be translated from one file. The English is unchanged.
  Book content you import, and the rules tables the module carries, stay as
  they are. (#169)
- **Downtime unlocks through Manage → Downtime only.** The hub's Downtime
  section had a **Book** dropdown and the Importing selector listed a
  standalone **Downtime** type — both asked a GM to say which book they had
  pasted, a choice the Manage row (or the Downtime window's **Unlock via
  Importer** button) had already made. Both are gone: the section names the
  book it was opened for as plain text, and nothing in it can switch books. The
  Manage batch run unlocks Cursed Scroll 6 and the Western Reaches Players
  Guide in the one pass, reporting per book when its PDF is not linked, and a
  downtime page pasted under Auto-detect still lands in **Skipped**, now
  pointing at Manage → Downtime. (#313)

### Fixed
- **The battle map picker's Camp switch works before a map is chosen.** With no default map for the party's terrain (a keyed location, for one) the switch was greyed out saying "This map has no camp version" while no map had been chosen. It can now be set first: the cards show their camp art and the map you choose opens as its camp. It still goes quiet for a chosen map with no camp art, and for a world scene.
- **A keyed hex's Hex Data shows its journal page and its title.** A hex pinned from the book (Haldrin's Tower on 3826, say) opened Hex Data with an empty Keyed location title and no sign of its page, because the window read only the stored cell and the pin was never consulted. The title now falls back to the pinned page's name (without the printed number), the hover card and a player's card show it once the location is disclosed, and the window lists the hex's journal pages with a button to open each. A title you type still wins, and a hex with no pin gets neither.
- **A table row that leaves off a creature's "The" now links to it.** The books print "Willowman" and "Tarrasque" in a region's encounter table but name the creature "The Willowman" and "The Tarrasque", so those two rows imported as plain text, and rolling one gave no creature card and no Battle map button. Linking an encounter table now also matches a creature's name without its leading "The" (a creature that really has the bare name still wins). Tables already imported keep the plain row until they are enriched again.
- **The Hex Data hover card no longer follows the pointer over a window.** Hovering a hex and then moving onto the Calendar, a journal or any other window left the card sitting on top of it, because the map kept reading pointer moves from beneath the window. The card now shows only while the pointer is over the map itself, and clears when it leaves the map.
- **Carousing no longer starts while Shadowdark Extras has a carouse under way.** Begin is refused, and so is starting a night that is still being set up, with a message to finish or reset the Extras carouse first, so the same characters are not charged in both modules. A night that is already rolling can still be resumed, and nothing changes when Extras is absent or its Carousing is off.
- **Column-check warnings no longer pop up every time the world loads.** When the world loads, the GM's client files the calendar's holiday and holy-day chapters from your linked books if they are not filed yet, and that read toasted "Column check" warnings for the Player's Guide's god pages every time it ran. That filing now waits until the importer has put something in the world (a book that is only linked is not a request for its chapters; the import guide files them after the import), and reads quietly when it does (the warnings go to the console); the import guide and Chapter to journal still show them, since you asked for those reads.
- **The hex map's river and path reading no longer calls a river a path when it only clips the hex.** A river that cuts a corner or a side of a hex leaves a short chunk of line, and the scan took it for a path. On the verified Western Reaches map that was the single biggest error: 30 river hexes read as paths. The scan now tells them apart by size (a path is a row of single dots; a river is a long double line), which takes the river and path mistakes on that map from 81 to 37, and the review list now holds about half the mistakes that remain instead of a quarter.
- **Fair winter days no longer snow.** A fair day showed Foundry's snow in winter, which read as a storm on a day the weather card calls fair. Winter now shows nothing on a fair day, like spring and summer; autumn's falling leaves stay. A stormy cold day is still a blizzard.
- **Ctrl+Z undoes a move in one press during a crawl or combat.** It used to undo the movement budget first and then charge the undo as a new move. Now one Ctrl+Z puts the token back and gives back what it spent this turn; walking back further than that costs movement like any move, and out of turn it is locked like any move; turn resets and Rollback are no longer undone by Ctrl+Z either.
- **A battle map set up from travel puts the travelling party on it, with several parties too.** The characters placed came from whichever party was selected in that GM's browser, so after a reload with several parties on the map nobody was placed, and a GM who had last opened another party's sheet got that party's characters. While the party is travelling, the battle now uses the party behind the travel token. With no travel, or a travel token that is not a party, it uses the selected party as before.
- **Chaos Mode works again on Foundry 14.369.** That build stopped recording which turn just ended when a round change is held back, which is how Chaos waits for the reroll. At every round change the second-to-last combatant's turn then ended twice and the last combatant's turn started twice, so "until end of turn" effects ticked twice, and a Taunt held by the last combatant never ended. The round change now carries the turn that ended with it.
- **Drag an actor anywhere on the Party sheet's Members tab to add it.** The drop only landed on the cards or the empty-party box, so once two characters were in, the blank space below them ignored the drop. The whole Members tab body takes it now; the other tabs still do not.
- **Players see the other party characters on the party sheet without Observer on them.** A player character in the roster now shows its name, health, armor, level and abilities to everyone who can open the party sheet, instead of a "Missing member" placeholder. Hirelings and mounts still need Observer, so a roster entry cannot expose a hidden creature.
- **The party sheet's marching order takes a drag into an empty square.** The empty squares were switched off, and Foundry gives anything marked disabled no pointer events, so a dragged member could only be dropped on another member and never into a free position. The squares are now plain elements that always take a drop, and they work from the keyboard (Enter or Space) as well.
- **A clock step no longer jumps forward and back when a second GM is logged in.** With real-time light tracking on, the Shadowdark system ticks the clock from whichever GM holds its light tracker, which could be a co-GM (or a helper account left logged in) rather than the GM whose clock buttons, walks and camps move time. That GM's ticks were sent from a clock that had not yet seen the move, so +10 minutes went forward and straight back, and a night in camp stuttered. The GM who runs travel now takes the light tracker when they load and whenever a GM connects or leaves.
- **Hovering a route and walking a hex no longer freeze an imported hex map.** On a map the importer set up (the Western Reaches), every hex the route search or a move looked at read the whole map's ~4,800 terrain tags again, so pointing at a far hex could hang the browser for seconds (Firefox's slow-script warning) and every walked hex stalled. Each search or move now reads them once. The same went for updating the players' view of the map after each hex the party walks into: it re-read the tags once for every hex already recorded, about a second a hex on the Western Reaches by mid-campaign, and grew as the map was explored; it now takes a few milliseconds. And each screen redraws its fog once a reveal, not twice.
- **Start day, Make camp and every dawn no longer freeze the game on a map with Levels.** The fog reveal started its line-of-sight checks from the party token's grid position, which carries the token's elevation; Foundry then walked a 3D path that never ended, filled the browser's memory and locked the page (and the PC) up, with "out of memory" and "WebGL context lost" in the console. The reveal now ignores the elevation.
- **A reload no longer shows the whole hex map as unexplored to the GM.** The GM's private hex records load on demand, and the first fog draw on a fresh page ran before they had: every hex read as unexplored, so the explored area was veiled like the rest until something wrote a record. The first draw now waits for the records.
- **The GM's hex hover card shows the terrain.** On a hex the players have not found, the card used to say "Concealed from players" with no terrain; the GM now sees the hex's real terrain there. Players still see the concealed line.
- Camp: a camp made before dawn no longer runs until the evening. A day opened at 1 am has its night checks that evening, and the camp waited for the last of them (4 am to 11 pm). Only the checks before the next 06:00 hold a camp now.
- Camping: choosing Existing torches as the fire source now spends the torches and lights the fire when you lock choices; the second "review deductions" screen is skipped for that choice. With fewer than three torches the camp goes on without a fire and the camp window says so.
- Chat: a plain dice roll card (camp task rolls, the interrupted-rest CON check) showed only its formula, because the system's card layout pushed the total out of the box. The total now sits beside the formula.
- Camping: Lock choices no longer fails with "The camp choice is unavailable" on the hex map. A party token that never split into member tokens now counts as at the campfire. Every PC starts Ready, so the per-PC Ready click is gone, and a task's description is always shown instead of folded away.
- **Make camp opens the camp window first, the night ends at 06:00, and the Travel panel shows the camp.** The bar's Make camp no longer runs the night straight through when the tasks were already rolled and the window closed: it opens the window again, and Night inside it runs the night. Camp now breaks at the next 06:00 (or the next sunrise if that is later) instead of a summer 04:30, and the next day waits for Start day. The Travel panel's step list stands on Resting (7) while the camp is being set up and on Night (8) while the night runs.
- **A night's encounter checks no longer come back to back.** Start day rolled each check's hour on its own, so the night's two checks could land on the same hour (the second fired the instant you pressed Continue) or an hour apart. Checks of one half of the day are now at least two hours apart: the party finishes the first encounter, goes back to sleep, and the second comes later. Day checks follow the same rule.
- **No more "failed to register sdeVehicleBody partial" error in the console at start-up.** The Mount and Boat sheets stopped using that shared tabs template, but a merge put its registration back; it is gone again. Nothing on screen changed.
- **Building an adventure map again no longer undoes hand-corrected walls and lights.** Tools → Adventure map on a scene that was already built, or the placer's From book button, used to delete every wall and light the module had made and put the shipped ones back. Now, once a scene has them, they are left exactly as they are.
- **A merchant sale never pays for more than the seller holds.** Typing a quantity larger than the stack in the Sell tab paid for that many and restocked the merchant with them; the sale now stops at what the character carries.
- **Picking up a dropped pile pays out what was dropped.** Every player owns a pile so the pickup button works, which also let a player rewrite what the pile said it held. Pickup now reads a copy the GM keeps on the scene. A pile dropped before this update can only be picked up by the GM.
- **The monster update after a module upgrade keeps a GM's notes and other modules' data.** It used to rewrite a pack monster's notes whenever it touched the monster, so a paragraph the GM had added was lost, and an attack it rebuilt lost Shadowdark Extras automation and its effects. Notes are now rebuilt only when they are still the old plain text, and a rebuilt item keeps the old one's flags and effects.
- **Replacing a document on import keeps what the import does not mention.** Replace kept only this module's flags, so another module's flags (Extras automation) and an item's effects were dropped on every re-import of gear, monsters, tables or classes. Now every flag the import does not declare stays, an item's effects stay unless the import carries its own, and new rows are written before the old ones are removed, so a failed write leaves the old ones rather than none.
- **Two players rolling on one Request roll card at once both stay on it.** The second result used to erase the first, which brought that player's Roll link back and let a trap's damage land twice. Results for a card are now written one at a time.
- **A trap set to fire once fires once when a group walks in together.** Every token's entry used to pass the check before the trap was marked as sprung, so a party of four got four cards and four rounds of damage.
- **Rolling initiative late in round 1 no longer sends the turn back to the top.** Once a turn has been passed, a combatant who joins and rolls keeps the turn where it is; before, the first combatants acted twice and every movement budget refilled.
- **Claims on one loot card no longer undo each other.** Two players claiming different items at once, or a GM's Give or Assign landing beside a player's claim, could un-claim an item that had already been handed out, so it could be claimed again. Every write to a card now happens in turn.
- **A shop purchase that cannot be saved charges nothing.** Buying from a merchant or the catalog, or paying for a Gamble, took the coins first and never checked the prize arrived, so a failed item cost the player their coins, and a blocked coin update gave the item away free. The purse and the items are now read back; if an item does not appear, the coins go back (a Gamble also takes back any prize it did make) and the player is told. Coins given back are added to the purse as it is by then, so a payment that landed in between is kept, and an item that was saved but reported an error counts as delivered. If the coins cannot be given back either, the player is told so and the GM is told to add them by hand, as for a sale whose payment cannot be saved. The same holds for the bastion's shops.
- **Paying into or out of a bastion never loses the gold.** When a purse or treasury update saved and then reported an error, the other half of the move was skipped: a deposit left the purse paid and the treasury empty, a withdrawal left the treasury paid and the purse empty. Each step is now judged by reading the gold back.
- **Pit fighting's Apply pays each fighter's renown once.** A double click, or clicking Apply again after one fighter's award was refused, awarded everyone again. A retry now pays only those whose renown has not landed.
- **Luck gifts and Parry no longer lose or mint a use when two land at once.** Two players giving a luck token to the same character could destroy one, one player's two quick gifts could create one, and two Parries against one character on two attack cards could both undo their damage on a single use. Gifts, and parries, are now handled one at a time.
- **Deploy and Gather move only the members the asking player can see.** A player who owns the party could add any actor to its member list by hand and have the GM place a hidden monster's token or remove another character's. Members the player cannot see are now left alone. And the GM now checks every member list a player writes: an actor that player could not have added (not theirs, and not already a member) is taken off again, so camping, travel, quest rewards and the party light only ever see members the add rule allowed.
- **The old monster migration no longer copies monsters twice.** `monsters.migrateSuite` picked up monsters placed on scenes from the module's own pack and copied them back into it, and a run that stopped part way, or one doc that failed, made a fresh copy on every later run. Monsters made from a compendium are skipped, a monster already copied is only marked, and the old pack is locked only once everything in it has moved.
- **Arrows, bolts, spikes and rations are bought by the bundle and sold by the piece.** The book prices them per bundle (Arrows 1 gp for 20, Rations 5 sp for 3), but the shop mixed the two: buying one bundle from the catalog gave 20 arrows and buying two gave 2, the merchant charged 1 gp for a single arrow, and selling 20 arrows paid 10 gp. Buying now gives whole bundles, and selling pays the bundle price shared out over what is sold. A shop holding less than a bundle (13 arrows a player sold back) sells what it has at its share of the price.
- **Dropping an item never loses it.** The item used to leave the character before its pile existed, so a pile that could not be placed took the item with it. The pile is made first now; if it cannot be placed, the item stays on the character and the player is told. Two quick drops from one stack no longer make more than the stack held: drops from one stack now happen in turn.
- **Relink loot table keeps every row as the GM left it.** It rebuilt the whole table whenever one row changed, losing row images, descriptions and drawn marks, and a failed rebuild left the table empty. It now links only the rows it can, in place.
- **The Cook's meal and a camp's fire follow the calendar's own time.** On a calendar with longer hours or days, the meal's bonus and the fire's eight hours were counted in Foundry's default seconds; the meal now lasts one of the calendar's days and the fire eight of its hours.
- **The overland bar's sunrise and sunset times, and the travel day's time per point, read in the calendar's own hours.** A calendar with 100-minute hours showed 19:75 as 20:15, and a point's "1 h 20 min" counted 60-minute hours.
- **Hiding a token in combat no longer writes twice.** Every GM tab that was connected, the Bridge included, repeated the hidden-status sync; now only the active GM's does.
- **Selling several of an item pays the full price.** The shop rounded each item's sale price down before multiplying, so ten 5 cp torches at half price paid 20 cp instead of 25. The ratio now applies to the whole sale and rounds once.
- **A crawl rollback no longer sends a token back to where an earlier crawl began.** Starting a crawl or a new crawl round only reset the turn-start spot on the map the GM was looking at, and the Bridge reset nothing, so a party on another map kept an old spot and a rollback moved its token there through walls with a full move. The spot is now set on the scene the players are on as well, and ending a crawl clears it on every scene.
- **Shadowdark Community Tokens is one source in the Monster Art manager, not two.** When Foundry registers the module, the manager also found the same art folder on disk, so the pack was listed twice, a monster could be shown two options from it even where both were the same art, and part of the "Only monsters with a choice" count was not a choice. The two findings now merge into one source — the module's own art map first, the folder filling anything it lacks — and a source's count says how many monsters it can actually skin. Apply writes exactly the art it wrote before (#408).
- **A reviewed imported monster shows one option per art pack.** Where the reviewed pick and the name match were two different files of one pack (Troll, Deep: the night troll was reviewed, the plain troll name-matched), the row showed both and counted as a choice, though only the reviewed one could ever be applied. The reviewed pick now replaces its pack's name match. Apply writes the same art as before.
- **`game.shadowdarkEnhancer.hexMaps.openTagger({ legend: true })` now does what it says.** The macro entry point dropped its options, so the window opened in plain mode without reading the map; it now passes them through.
- **A keyed location or settlement finds its region's random encounters.** The book's keyed hexes are tagged with what sits on them (keyed location, village, town, city), which no encounter column matches, so a travel check on one rolled nothing and the Encounter zones picture drew it grey. They now stand on the ground their keyed row prints ("Mountain", "Swamp, coast"), coast included, for the check, the Hexplorer card and the picture alike. A row that prints only features ("Coast, river") names no ground and still finds no column.
- **The Encounter zones picture shows the zones.** It painted every hex that found a table the same green, so a whole imported map looked like one zone. Each region now has its own colour (the Regions picture's), shaded by which of its columns the hex rolls; amber and grey still mean a tie and no table.
- **A creature named in an adventure's key is placed, and a named potion is an item.** "A duergar named Rotid" with no number counts as one creature, so it gets a token. A "Potion of Fire Protection" the system has no item for is filed as a potion in the area's folder and linked in the text, as a scroll is.
- **The Random Encounters window shows a row's rolls and DCs live.** A row such as the Halls' acid quicksand showed `[[/r 1d4]]` as literal text in the result card; it now shows the dice as rollable links. A Cursed Scroll book's encounter tables also turn "DC 12 DEX" into a request link the GM clicks to ask the players (tables imported before this need Relink to pick it up).
- **The import wizard no longer flashes importer windows over its progress.** While it imports the library, the Class Importer, Spell Importer and Item Builder it drives stay out of sight; they still open normally by hand and from the advanced hub. Cancel on the Done page does nothing instead of asking "Leave the importer?".
- **Closing the import wizard on its Terrain page asks while hex maps are still unnamed.** The question says how many are waiting and that the Hex Tagger's Legend step can name them later; the footer's Advanced importer asks the same. Once every map is named it closes without asking.
- **The Importer Hub opens again.** It failed with "The partial sdeTreeNodeUi could not be found" (the Manage tree called a partial name only the design harness registers).
- **The Magic Item Forge and the Monster Creator find tables you already imported.** Core tables imported from the Manage tree or with Import everything carry no identity stamp, so both windows called the book locked and asked you to import it again (and then offered to replace the table that was already there). A table now counts when it is the only one under the name the importer gives it. Nothing in your world is changed.
- **The Monster Generator imports.** Its Combat and Quality columns are on the numbered lines and Strength and Weakness are in a block below under their own header; the importer only knew the one-leading-column layout, so every row warned "only 3 of 4 columns had text". It reads both layouts now. The Generator and Make It Weird are also in the Manage tree under Roll Tables > Core Rulebook, so Import everything reaches them.
- **Tools > Roll tables opens the Roll Tables tab** instead of the Importer.
- **Regional Training says what is missing, and only reads that.** The window's "Not imported yet" is the trainers' descriptions and tasks (read from your Game Master's Guide PDF), not the benefit tables. The button is now "Read trainer pages" and skips trainers that already have an entry.
- **The Monster Creator no longer shows Make It Weird as locked right after an import.** A table read that started before the last change could finish last and be kept.
- **Dialogs are no longer crooked.** Session Tracking, Table Already Exists, Drop Coins and every other dialog opened at a squeezed ~200px, which stacked and right-shifted the buttons and clipped the title and inputs. They now open at a normal width and the buttons share one row (or fill each row evenly when there are too many).
- **Drop Coins can be resized, and the pile is pointed out.** After coins (or a loot item) are dropped from the Loot Generator, the spot is pinged and the view pans to it if it is off screen, so a half-size token is not lost on a big map. The Loot Generator's bottom buttons no longer overlap.
- **The crawl bar has a small gap between Combat and Tools** instead of a wide one.
- **Levelling up in the Character Builder raises current hit points as well as the maximum.** The character gains the rolled amount on both (current is capped at the new maximum), so a hurt character stays as hurt as before, and Undo puts both back. It used to raise only the maximum, which left a sheet reading 8/14.
- **Request roll works.** The Roll links on the chat card did nothing because the click handler was never registered. Clicking your character's link now runs the ability check and posts the result, with pass or fail when there is a DC.
- **The Party emblem icon shows again in the header.** Its picture was loaded from a path that resolved inside the styles folder, so the box drew empty. The picker tiles were fine.
- **The Party sheet header no longer stretches when the scene has no party token.** The long "drag the party onto the scene" warning now sits in a full-width strip under the header, so Marching order, Place / Recall and the grid stay in line.
- **Two unreadable text colours.** The gold primary buttons (the monster importer's and the loot generator's
  Roll) now have near-black text instead of cream, and the encounter result chat card's text is no longer
  black on black in dark mode.
- **The Description editor opens on the mount and warband sheets.** The notes editor was marked `collaborate="false"`, which Foundry v14 reads as "collaborate", so clicking the pencil only logged an error. The attribute is gone.
- **The Warband sheet is an ApplicationV2 sheet, built like the Mount's.** It no longer borrows the system's old
  NPC sheet. It has the Mount's Abilities layout (HP, AC and Level, the six modifiers, Movement, Alignment,
  Dark-Adapted and the attack lists), then **Warband**, Spells, Description and Effects tabs, in the system's own
  NPC look. The Warband tab keeps everything it had: the commander dropped as a player character, the allowance
  across that commander's warbands, the upgrade checklist, the garrison, upkeep (Charge a Month, Pay Arrears,
  Return to Service) and the morale bonus, and every change still goes through the active GM's writer and the one
  `warband` flag. The Mount and the Warband now share one stat-block sheet class and its markup, and the Mount's
  "Dark-Adapted" label is dark ink instead of near-invisible white.
- **Safer destructive prompts.** The importer's delete-copies dialogs now default to Cancel, so pressing Enter no longer deletes. The other destructive prompts (deleting a recap session, clearing hex tags, ending a crawl, resetting level guidelines and similar) already focused the safe button; their buttons now name the action (Delete session / Keep it) instead of Yes / No.
- A Bastion's window is titled with its name, not "Bastion: Bastion".
- Window titles are no longer clipped: the Character Builder, Party and other Enhancer windows picked up the Shadowdark system's 40px blackletter heading size on their title bar, which overflowed the header. The title is back at the header's own size and font.
- **The mount sheet is an ApplicationV2 sheet, laid out like the native NPC sheet.** It no longer borrows the
  system's old NPC sheet. It keeps the system's NPC header, and Abilities has HP, AC and Level, a **Stats** box
  in place of Modifiers, Movement, Alignment and Dark-Adapted down the left, beside the Attacks, Special
  Attacks and Features boxes. Stats is the Player sheet's box: STR/INT, DEX/WIS, CON/CHA, each score with its
  modifier, a pencil to edit the base scores, a click on the name to roll the check, and a damaged score in
  red. The "Full ability scores" box with its paragraph of explanation, and the stats box that showed on every
  tab, are gone. The Mount tab keeps its rules in two columns with Level Up, Push Check and Morale Check on
  top. Scores, damage, riders and mount rules are stored exactly as before.
- **Marching order has no pause and no Resume button.** Following used to stop after a reload, a scene change, a leader change, a teleport, combat or any blocked step, and sat there until someone pressed Resume. Now it follows whenever the switch is on and the members are out: a member who cannot take a step (a wall, a missing token) stays where they are and the others carry on, a teleport is not followed, and nothing follows during combat. Followers keep the 3×3 formation while the leader walks, turned to face the way the leader is heading (the grid's top row is the front, so turning the leader around reverses the order; hex maps stay north-up): each goes to its slot around the square the leader stopped on, and when a wall is in the way it walks round it, one square at a time, to the nearest square it can reach, so nobody gets stranded in a side room or a tight row. Followers and Export no longer refuse a square that only touches a pillar's corner; both use core's own test: inside the scene, a clear line between the squares' centres. Export uses the same test to place members, so the 3×3 grid arrangement is kept in a pillared room instead of collapsing into one file down the only column no pillar touches.
- **Members can be placed from a party token that touches a pillar.** Placement checked each corner of the party token's square on its way to every candidate square, and a corner inside a pillar (a small closed wall on a grid intersection) crosses that pillar's edge on every path, so the deploy reported "No wall-safe position" for everyone. Placement now uses Foundry's own test: inside the scene, with a clear line between the two squares' centres. A square that only touches a pillar's corner is fine, so the 3×3 grid arrangement is kept in a pillared room instead of collapsing into one file.
- **A Party made from Create Actor can place and recall its members.** The Shadowdark system turns off "Link actor data" on every new non-Player actor, so a new Party's tokens were unlinked and Import/Export Members said there was no party token. Parties are now created linked, and existing Parties are linked when a GM loads the world (tokens already on a scene stay unlinked: delete them and drag the Party onto the scene again). The message now says what to do.
- `game.shadowdarkEnhancer.party.open()` on a native Party no longer throws `can't access property "style"`: it waits for the window to render before bringing it to front, and now returns a promise that resolves to the window.
- Create Actor lists one Party, not two: with Shadowdark Extras also active, its separate "Party" entry is dropped and the Enhancer's stays (Extras on its own still shows its own). Existing Extras parties still open in the Enhancer's sheet.
- Make Party Travel actionable in-sheet: camping/carousing choices and results no longer open separate activity windows. Embed Party-scoped quest management and payout confirmation, and edit descriptions inline. Disable Place/Recall without a linked Party token; keep camp rules collapsible and saved results above task setup. Label unavailable carousing tiers and disable commitment until usable tables are selected.
- Restore the existing ApplicationV2 Party-sheet layout, detailed portrait/stat/ability/effect cards and five tabs instead of the stripped-down replacement. Native flagged Party actors open their Party sheet normally; Create Actor offers Party while preserving the existing flagged-NPC representation. Remove the all-world actor dropdown; members are added explicitly by drag-and-drop.
- Name the Party header's movement controls: a visible Marching formation heading, an explicit `Leader:` line, and a labelled `Status:` line, instead of one unlabelled leader-plus-status debug string. Restore visibly ticked native checkboxes across the sheet; Foundry 14's dark colour scheme was rendering them as unreadable solid squares.
- Review follow-ups for the native Party and hex work: Gather checks combat before its first write and recalls tokens orphaned by a roster edit; a saved oversized formation is rebuilt by a drag instead of deadlocking the grid; the driving browser tab is remembered per tab, so a second tab of the same GM no longer pauses an active march, a deleted leader names the missing member, and the reload pause queues behind an in-flight movement. Raw hex record writes refuse archive/history fields, a legacy cell's own `legacy` field is archived whole and reported, first-entry arrival history saves once before its chat card, player tooltips re-check hidden markers on pre-filtered input, and the treasury coin labels are localized.
- Second review pass on the Party and hex work: fog and coordinate refreshes read each scene's store once per refresh pass instead of once per hex; a camp resolved without a canvas declines its fire instead of blocking; a quest payout skips a recipient that vanished or is not a Player with one warning instead of wedging, and a recall clears its deployed flag before its own deletes so its own leader deletion cannot pause it; a leader drag queues behind an in-flight recall and deployment searches the anchor's neighbourhood, not the whole map; party lights only pay a scene-wide perception refresh when the mirrored light changed; carousing state copies and its table sweep are memoized; a total-wealth loss stays a visible GM action instead of an automated coin deduction; literal localization keys replace the built and tabled lookups, and character checks use the system's `isPC`/`isNPC` getters.
- **The Importer Hub's Rules Data step sits in the Manage strip, not under the paste box.**
  It was a block of its own between the paste box and Manage, taking its space whether or
  not anything was left to fill. It is the first item under **Manage** now, showing and
  doing what it did before; the "isn't set" cards and the Start day hint still open the
  hub straight onto it, expanding Manage first. (#311)
- **A batch import leaves no importer windows open behind it, even ones you had up.**
  The runner closed only the workspaces it had opened itself, so if the Spell Importer,
  Class Importer or Item Builder was already open when you pressed **Import everything**,
  the run reset and drove that window entry by entry and then left it where it was, frozen
  on whichever entry it had just processed. Every workspace the run puts to work is now
  closed when the run ends; one it never touches stays where you left it. (#312)
- **The importer's Manage tab no longer lists places and factions as locked monsters.**
  Monsters showed rows such as Lord Hedron, Volcano Erupts, The Duke and Thieves'
  Guild as still locked. They were never monsters: the tab read capitalised phrases
  out of your rumor and encounter tables and treated any it could not match to an
  actor as a missing statblock. No book prints one, so they could never be
  imported, and while they stayed the tab hid **Import everything** and told you to
  link books you had already linked. A bestiary now lists only the monsters its
  book actually prints.
- **A Mount in the importer is a Mount actor, and opens the Mount sheet.** The Mounts
  row used to count a same-named bestiary NPC (the Cursed Scroll 2 war horse, say) as the
  imported mount, so the row showed done and opening it gave an NPC sheet, or whichever
  sheet the world had made the default for NPCs. The row now counts only Mount actors,
  opens only those, and importing a mount is no longer skipped because an NPC shares its
  name. Mounts already imported from the Western Reaches guide are unchanged; the NPC
  horses stay as the bestiary entries they are.
- **Painting a map by hand no longer needs a tag to exist first.** **Brush** and
  **Show tags** only appeared in the Hex Tagger once at least one hex was tagged,
  so on a map the classifier reads badly (a hand-drawn one like The Gloaming) the
  way to paint it by hand was not there. Both are offered as soon as the map is
  numbered; only **Send to Extras**, which has nothing to send before, still waits
  for a tag.
- **Hexes painted with the brush are no longer erased by the tagger's next save.**
  The brush writes straight onto the scene, and the tagger window kept its own
  older copy and saved it back over the painting the next time it saved: paint a
  hex, press Apply, and the hex was gone. The tagger now takes in tags written
  from outside (its header counts follow the brush too) and keeps them.
- **Pressing Apply twice on Map size no longer drops the top row.** On a print
  like The Gloaming, whose first row is full hexes, the first Apply stored the
  "top row is frame" box as "nothing"; the next render guessed it back on from
  the row counts, and the second Apply took eight hexes off the map (170
  numbered of 178). The box is stored either way now. The map overlay that shows
  a hex's number on hover also follows a renumbered map instead of keeping the
  old numbers until it is toggled.
- **A map numbered from 0001 keeps its last row.** The hex tagger read a map's
  size as if its numbers began at 0000, so The Gloaming (first hex 0001) lost
  its bottom row of hexes and the last hex of each shorter column: 170 numbered
  hexes of 178, with 1210 among the missing. Key-location pins for those hexes
  came up "off the map", and setting the map size in the tagger would have
  cleared their tags. The scene now remembers the number it starts from, and a
  map whose first column is odd (0100, 0101) names its lowered columns by the
  printed column rather than the image's.
- **Hex map from image lines the grid up on a print whose even columns are the
  lowered ones.** The scene put Foundry's grid half a hex above the print for
  those prints (only the Western Reaches, whose odd columns are lowered, had
  been checked), so the hex tagger cut every picture through the middle of a
  hex. It also no longer skips the top row of a jagged print of full hexes as
  if it were label margin: the detector now tells a half-cut first row from a
  full one. And Foundry's own grid centres every other column's first row on
  the scene's top edge, which cut the top row of such a print in half: its
  scene now starts one row of cells above the print, so nothing is cut. A
  print Shadowdark Extras can take as it stands (odd columns lowered, first
  hex 0000 or 0101) keeps its first hex on the scene's top-left cell instead,
  because Extras numbers a map from there and Send to Extras would refuse it.
  A first row the detector saw cut in half is now skipped even when the
  lowered columns are as long as the others. And when the counts you type do
  not fit the two corners you set by hand, Create stays off and says so,
  instead of creating the scene with the previous grid.
- **Stepping back past a corpse.** Previous Turn onto a dead enemy (or a
  warband following its commander) bounced forward again, so the GM couldn't
  step back past it. It now keeps stepping back. And a player's Next Turn
  that would only reach corpses before the round ends is refused as a round
  change, as it is at the last turn. (#203)
- **The sky follows the party's map.** Darkness and weather were written only
  to the world's active scene, so with a dungeon active while the party token
  stood on the hex map, the map never darkened and never showed a storm. The
  sky now covers the active scene and the scene the travel token is on, and
  is set again whenever Overland's state changes. A write that fails on one
  scene no longer stops the other. (#294)
- **Imported gear shows up in the Merchant Shop, and things with no price
  leave it.** The Catalog tab only read the system's two gear packs, so the
  Basic Gear, weapons and armor the importers wrote never appeared. It now
  lists the imported items pack as well, and the Manage tab's compendium
  browser can add from it. Items with no list price (the three Light Spell
  stand-ins, the Basilisk Egg, Thieves' Tools, the Holy Symbol, the five herbal
  remedies and most magic items) are no longer sold there for free, and
  neither are the spells and talents in the imported pack or props from
  treasure tables; a catalog buy of any of them is refused. Already imported
  worlds need nothing: the shop reads what is there. To sell an unpriced item,
  add it on the Manage tab with a price. The Catalog is the player-facing tab,
  and the imported items pack is GM-only in the compendium list but a player's
  client can still read its index, so the Catalog lists every priced gear item
  of every book the GM has imported, including books the table has not
  reached; a GM who wants to hold a book's gear back stocks the Buy tab by
  hand instead. The shipped **The Merchant - Western Reaches** now stocks every
  priced Western Reaches gear item in the imported pack instead of matching
  names, so items the importer spells differently (Glow Paste, Jar; Rope,
  Morzo Silk) are no longer missing from its Buy tab, and it lists a document
  once even when two of its entries resolve to it. The saved preset updates on
  the next GM load; a shop already loaded from it keeps its old stock until
  Manage > Load. (#291)
- **A GM signed in in two tabs no longer does everything twice.** Foundry sends
  a request meant for the active GM to every tab that GM has open, and runs the
  module's hooks in each. With two tabs open, a monster's stat rider rolled and
  applied twice and combat loot dropped twice. Now the browser picks one tab to
  do the work, and when that tab closes or reloads, the other takes over at
  once. The same goes for every user a request names: the GM an off-duty clock
  move is handed to moves it once, not once per tab, and a player asked to roll
  a save or a death timer rolls it in one tab. A dying character's timer ticks
  once per turn. This needs https or localhost: over plain http on a LAN, and
  for the same user on two devices, both tabs still work. (#288)
- **Random ancestry no longer turns a Half-elf into an Elf.** A table result
  matched any ancestry whose name it contained, so the population d100's
  Half-elf rows made Elves in a world without half-elves. A result now names
  an ancestry only by its whole name, and otherwise falls back and says so.
  (#187)

- **A book your host won't let you upload can now be linked where it lies.**
  A PDF refused as "too large" is stopped by the web server or proxy in front
  of Foundry, and the importer took the refusal as a success: it linked the
  book to a file that was never written, and every Grab failed later. A
  refused upload now says so and links nothing, and Tools → Source PDFs has a
  second button, **Link a file on the server**: put the PDF in your Foundry
  data folder by any route and point at it. The library also checks the file
  behind every linked book, so a bad link from an older version corrects
  itself. A book in a host's asset library (The Forge, S3) is still taken on
  trust.
- **Sideways pages import correctly.** 39 pages of the GM Guide draw their
  text rotated, and the grab read them as stacked gibberish. It now reads them
  upright. This also repairs about 25 pages in books you already own, most of
  them in Cursed Scroll 4.
- **Grid cells no longer borrow their neighbour's text.** Where a printed grid
  set two cells barely more than a word-space apart, they came through welded.
  Cell boundaries are now read from the PDF's own item positions. This also
  repairs rows in Cursed Scroll 2 and Cursed Scroll 5.
- **An imported statblock keeps the book's own "or".** A creature that
  attacks "1 shortsword +1 (1d6) **or** 1 spell +4" imported with an "and":
  two attacks where the book offers a choice of one. It hit 35 of the GM
  Guide's 90 monsters and every earlier import from a book that offers a
  choice. A statblock re-saved from the Monster Creator still flattens to
  "and", because the Shadowdark NPC schema has nowhere to keep the connector.
- **A group heading no longer welds onto the monster beneath it.** Imports
  produced names like "Basilisk Cultists Stone Shaman" (Cursed Scroll 4) and
  welded names in the Core bestiary. The monster keeps its own name.
- **The god prayer generators accept a hand-typed paste.** The eight Western
  Reaches prayer tables only parsed from a **Grab text** pull. A paste copied
  out of a PDF viewer is now rebuilt from the rows themselves, and a `|` typed
  between the cells works too. The rebuilt table carries a warning to check it
  against the book.
- **A shape that didn't match the paste no longer fails in silence.** The Hub
  now says so, and says what to do: pull the page with **Grab text**, or paste
  the rows with their spacing intact.
- **The Roll Tables catalogue sees what the Manage tree imported.** Every
  Manage import read "missing" there, however often it had been run. A grid
  row is now judged by its columns, too: imported when every column is
  present, partial when some are. Importing a grid from the catalogue no
  longer renames its first column after the grid.
- **A bestiary row no longer re-runs forever.** Whether a book's monsters are
  present is judged by name across every source, so a creature imported from
  one book satisfies the other book's row.
- **The batch no longer reports skipped documents as created.** A run over a
  full library said "90 created" while creating nothing. It now says what it
  skipped, on monsters, mounts, items, spells and boats alike.
- **Page furniture no longer becomes table rows or result text.** A page
  footnote or page number such as `54 *New monsters, pg. 283` no longer lands
  as a row, and a footnote marker no longer ends up inside a result
  (`Aquatic1`, `Beast1`). A book's printed row key is dropped where it can
  never match what Foundry rolls: the d40 NPCs in the City of Masks key their
  rows 10–49.

## [0.17.3] — 2026-09-16

### Changed
- **Fill patron descriptions moved out of Tools.** It now sits where the
  patrons are: an imported Western Reaches patron whose Item has no
  description shows **Fill description** on its row in the Manage tree, and
  the Boons folder shows **Fill all N descriptions**. The buttons appear only
  while a description is missing and the Western Reaches PDF is linked. (#167)

### Fixed
- **Window header icons.** The ⋮ and ✕ controls at the top right of the
  Character Builder (and the other Enhancer windows styled with the system's
  `shadowdark` class) rendered as missing-glyph boxes: the system's button
  font rule reached Foundry's icon buttons. The icon font is restored on the
  glyph itself.

## [0.17.2] — 2026-09-16

### Fixed
- **Western Reaches patrons reach the Character Builder.** Importing a WR
  patron's boon table now also creates the Patron Item that the builder, the
  system's character generator, and the system's level-up all look for, in a
  `Patrons and Deities` pack under Character Options. The eleven WR tables use
  the system's `Patron Boons: <name>` naming so the system's Patron sheet
  lists them too. Worlds that imported the tables before this release are
  renamed and linked on the GM's next load. The eight WR gods already ship as
  system Deity Items, so nothing changed there. (#167)
- **Patron descriptions.** The Patron Item takes the patron's blurb printed
  above the boon table as its description, the same shape as the system's
  own Patron Items. For worlds that imported the tables before this, **Tools
  → Fill patron descriptions** reads each patron's page from your linked
  Western Reaches PDF and fills the empty ones. A description you edited by
  hand is never overwritten. (#167)

## [0.17.1] — 2026-09-15

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Players manage their own Luck tokens on the Crawl Strip.** Right-clicking
  the Luck pill on your own character adds a token. Until now only the GM
  could do that. Left-click still spends one. Left- or right-clicking another
  player's pill gives them one of yours. Every change posts a chat card, so
  the table sees each token added, spent, or passed. (#162)
- **Previous turn and Reset Initiative on the Crawl Strip.** Out of combat, the
  GM's round column on the left of the strip now has a back button above the
  round number that hands the turn back to the previous player, like Previous
  Turn in combat. It appears once everyone has rolled. A reset button at the
  bottom of the column clears everyone's initiative. Until now that was only
  reachable by right-clicking Add Tokens on the bar. (#165)

### Changed
- **Hostile NPCs keep their numbers to themselves on the Crawl Strip.** Players
  now see only the HP bar on a hostile (or Secret) NPC's card. Its HP numbers,
  AC, and movement pill are hidden. The GM still sees everything. (#163)

### Fixed
- **A lit torch stays bright on every Crawl Strip card.** The flame used to
  fade with the rest of the card whenever it wasn't that character's turn, so
  you couldn't tell at a glance who had a light burning. The card still dims,
  but a lit flame now shows at full strength. (#164)

## [0.17.0] — 2026-09-14

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Search the Manage tree.** The review tree's toolbar has a search box
  beside the All / Still locked / Imported filter. Type a name, a book, or a
  page cite and the tree narrows to the rows that match, opening the folders
  that hold them so the hits are on screen without a click. A folder's own
  name matches too, so searching *Ancestries* gives you the whole branch. The
  filter still applies alongside it, and the **Import everything** and
  **Import all** counts stay the whole library's, not the view's. (#158)
- **Build characters above level 1.** A **Level** dropdown (1–10) in the
  Character Builder's footer sets the level the character is created at, and
  everything level-dependent follows it. Hit points roll one class hit die per
  level in a single roll — the Constitution modifier lands on the first die
  (minimum 1 total) and each later level adds its die raw, matching the core
  rules and the system's own level-up; Dwarf *Stout* advantage applies to every
  die, the **Max Level-1 HP** setting maxes every die, and the individual
  results are listed under the total and in the chat card. The class step adds
  one talent-table roll for each odd level reached (3, 5, 7, 9) alongside the
  level-1 roll, using the same roll/reroll/choice UI and the same *Lock talent
  rolls* rule. Spellcasters pick their class's spells-known counts **for that
  level** instead of level 1's. Changing the level mid-build re-scopes the work
  already done rather than corrupting it: talent rolls above the new level are
  dropped, surplus spells are trimmed per tier, HP is cleared for a fresh roll,
  and **Create Character** stays blocked until the outstanding rolls are made.
  Level-0 funnel builds are unaffected. (#159)
- **The Bard is an unlockable class** — from the *Western Reaches* (pg 34) or
  *Cursed Scroll 6* (pg 12), whichever book you own. The system
  ships a **Bard (Legacy)** — an older edition of the class, with different
  talent bands and *Presence* where this one has *Fascinate* — so the two are
  not the same character option. Import the Bard and the Character Builder
  hides **Bard (Legacy)**, keeping one Bard on the list rather than two. The
  rule is general: a `<Class> (Legacy)` entry steps aside whenever the current
  edition of that class is in your packs. (#157)

### Fixed
- **Importing a dual-source class from a Cursed Scroll grabbed the wrong page.**
  The one-press grab took the class's *Western Reaches* page number and read it
  off the scroll's PDF, so a Delver or Wyrdling from CS5, or a Duelist from CS6,
  pulled an unrelated page into the workspace, and the titles table was only
  ever looked up in the *Western Reaches* appendix. Each book now grabs its own
  writeup and titles pages (CS5 pg 14, CS6 pg 16).
- **A class feature whose name carries a qualifier in brackets is no longer
  dropped.** The Bard's *Fascinate (Focus)* was the one that showed it: the
  paste parser recognised a feature header only without the brackets, so the
  class imported with its signature ability missing and nothing said so.

## [0.16.4] — 2026-09-11

### Changed
- **No automatic import is offered for a book that isn't there.** The hub
  used to treat the eight standard books as linked whenever their default
  path was known, whether or not the file existed, so on a server without
  the PDFs every row offered an import that failed at the fetch. It now
  checks first. **Import everything** and each folder's **Import all** count
  only rows with a linked PDF and a page citation, and step aside for a note
  pointing at **Tools → Source PDFs** when nothing can run. The per-row
  **Import** button stays, since it opens the paste box for importing by
  hand.

## [0.16.3] — 2026-09-11

### Changed
- **One upload serves every world.** **Upload & link** now stores a book in
  `Data/assets/` under its standard filename, the shared folder every world
  already checks, instead of the current world's own folder. From then on
  every world on that server links it with no upload of its own. Books
  uploaded the old way keep working in the world that holds them; to share
  one, upload it once more from any world.

## [0.16.2] — 2026-09-11

### Fixed
- **Grab text works alongside Shadowdark PDF Importer.** That module loads an
  older PDF.js into the page, and Foundry's own PDF.js would rather use it
  than start a worker of its own. With both modules active every grab failed
  with `The API version "4.0.379" does not match the Worker version
  "2.16.105"`, while the viewer, which runs in its own frame, kept working.
  The grab now starts its own worker and hands it to every document it opens,
  so the two modules no longer share anything. The Troubleshooting page names
  the message and the workaround for older versions.

## [0.16.1] — 2026-09-11

### Fixed
- **Grab text works when your uploads live in an asset library.** On The Forge,
  and on any Foundry that keeps uploads in S3, a registered PDF is a full web
  address rather than a folder on the game server. The grab took that address
  and asked the game server for it, so every book failed with an
  `UnknownErrorException` while Foundry's own viewer opened the same files
  without complaint. The address now goes through untouched, the way the viewer
  already treated it. Nothing changes for a self-hosted server with plain
  paths.
- **A failed grab says why.** The error notice used to end in "see the
  console", and the console entry it pointed at was collapsed by default. It
  now ends with the browser's own reason — a missing file, a fetch it refused —
  so the cause is on screen without a console dig. A matching entry in the
  Troubleshooting page explains the two common reasons.

## [0.16.0] — 2026-09-02

Two things in this release you will feel immediately. You can import a whole
book without clicking through it entry by entry, and the content you import
arrives with pictures on it. Everything else is the importer getting quieter —
about ninety fixes, most of them things that only ever went wrong once you had
a real library in your world.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.

#### Import everything

There is a button on the Manage tree that imports the lot. Point the module at
your PDFs, press it, and go do something else. Every folder has its own
**Import all** if you would rather take one book at a time.

It does exactly what you would do by hand — find the cited pages, pull the
text, parse it, check it, commit it — and then tells you what it could not
manage. That report is the point. A row with no PDF behind it, or a class whose
parse came out wrong, ends up on a list with a reason attached.

Three promises, since you are not watching it work:

- **It never overwrites anything.** Every name collision keeps what you already
  have, so running it twice over the same library creates nothing the second
  time.
- **It never commits a bad parse.** A class that fails its quality check stays
  in the preview for you to look at rather than going into your packs broken.
- **Nothing vanishes quietly.** Every row it skipped is on the report.

#### Pictures for your imported content

Import a spell list today and you get 107 spells wearing the same grey
casting-hand. Every one of them now has art picked for what the spell actually
does — which matters more than it sounds, because the names are no help at all.
First Gate puts a creature to sleep, Second Gate silences one, Third Gate reads
its memories.

The same goes for the rest of it: 37 weapons, 13 armours, 44 pieces of basic
gear, and 60 treasure rows across three Cursed Scrolls.

Art you chose yourself is left alone, permanently. The module marks its own
picks as its own, and only ever replaces those.

#### Token art for imported monsters

73 reviewed picks covering the creatures you import from the Cursed Scrolls and
Western Reaches. These were matched by reading each creature's description
rather than its name, because Shadowdark's own inventions — Bezelak, Bogthorn,
Dralech, Skandrill — look like nothing in any token pack when you go by name.

A few are deliberately left grey. Death Slug and Wendel are slugs, and there is
no slug art in any pack anyone has published. A wrong token would look finished;
the placeholder at least looks unfinished.

#### The Character Builder's art gallery

There are now **Portrait from gallery** and **Token from gallery** buttons on
the Preview step, and everyone can see them. Before this, the gallery only
appeared for players who *lacked* file permissions — so the GM, who is the most
likely person to have bought a portrait pack, never got offered it.

- It opens showing your ancestry, with the closest matches first. Pick a
  half-elf and you see the portraits drawn as half-elves before the elven ones.
- A sidebar with a search box and filter chips, so a thousand pictures narrow to
  a dozen.
- Drag the window bigger. Hover a picture to see it properly.
- One pick dresses both the portrait and the token from the same character. If
  you have deliberately mixed two, that survives — it only fills the slot you
  left empty.

Any module can feed this gallery by publishing a `flags.galleryDatasheets`
manifest. Nothing is required — with none installed you browse the folders you
configured, as before.

#### Rolling characters without rolling

Standard Array and Point Buy, sitting beside the existing methods in the same
setting — so whichever you pick still applies to the whole table.

Standard Array hands out `15, 14, 13, 12, 10, 8` to place where you like. Point
Buy gives you 27 points and scores from 8 to 15, showing what each step costs
and what you have left as you spend it.

#### Token Art Manager

- **Drag a source to reorder it.** Eight sources and a pair of 13-pixel arrows
  was not a good trade.
- **Hover any thumbnail** — on the monster list or in Browse — to see it big
  enough to judge.
- **Three more art packs recognised:** Pathfinder NPC Core, Shadowdark Community
  Tokens, and Too Many Tokens. The art only has to be on disk; the module does
  not have to be switched on.
- **The source list and the help text fold away**, and stay folded.

#### And the rest

- **Monster Spells have their own compendium again** instead of a folder buried
  in Items, and the automatic refresh runs once per upgrade rather than every
  time you load the world.
- **Parry and Taunt work on their own** for the Duelist.
- **Treasure tables produce real items** — Sea Wolf Plunder, Dead Bandit Loot,
  and Diabolical Treasure, that last one still hidden until identified.
- **Mounts and boats import as actors** with their own sheets.
- **Cursed Scroll 3's Nord names** come in as four usable tables and two name
  generators instead of one four-column lump.
- **Point the Token Art Manager at your own folders**, not just at modules.
- **Imported monster text gets its checks and rolls made clickable.**
- **Every imported item remembers which book it came from.**

### Changed

- Monster Spells moved out of the Items pack. Existing ones migrate when you
  load the world, and your edits come with them.
- A loot row is matched as a name now, not by looking for a name inside it. A
  25 gp bottle of wine used to resolve to the system's 1 gp empty bottle.
- Public API is `1.3.0` — `loot.resolve` and `loot.generated` were added.
- The Core Adventure Generator's tables sit in the right group in the importer.

### Fixed

**Importer**

- The last spell on a page range no longer eats the pages after it (#155).
- Age and Occupation import with the right shape — Occupation is a `d4, d4` grid.
- The importer stops reporting spell lists as imported when they are not.
- Re-importing a class stops rewriting its talent table and titles with the same values.
- Fixing a title band in the preview no longer blocks Create.
- A gear description ends where the next item starts (#69).
- Flask and Bottle are skipped as system duplicates; Candle and Miner's Putty get their real mechanics.
- A currency row is refused even when it turns up on its own.
- Weapon properties in a description stop stacking up on re-import.
- Two books printing the same table name no longer collide.
- Siege weapons read the right page, and a seeded title line stops costing them rows.
- Two treasure enrichments of one table at once no longer double it.
- NPC and Rival Crawler support tables are importable again.
- Closing the window mid-batch stops the run instead of throwing errors at it.
- A batch closes the workspaces it opened, instead of leaving three stacked over the report.

**Character Builder**

- The gallery buttons do something when clicked — they rendered and did nothing.
- The gallery sidebar is legible; it was inheriting a serif from outside the builder.
- The search box stays put while the filters scroll.

**Token art**

- Reviewed art shows as reviewed, rather than reporting itself unavailable.
- The Werebear picks up the portrait that actually exists.
- The hover preview stays in one place instead of chasing the pointer off screen.
- The manager's header stops squeezing its own text into a narrow column.
- Monster backfill is safe to re-run and works through actors in a fixed order (#132).
- Encounters and loot tables reference documents the way Foundry v14 expects.

**Elsewhere**

- 718 deprecation warnings a session are gone (#148).
- An uncovered roll is refused instead of quietly returning a neighbouring row (#136).
- An empty effect list stops wiping a populated one.
- Boat sheets are readable.
- Importing an older bundle keeps its Monster Spells instead of dropping them.

### Removed

- **Forge & Loot is hidden.** Both its generators were placeholders that looked
  like working buttons and refused when clicked. Still reachable from the
  console at `game.shadowdarkEnhancer.forgeLoot.open()`.
- **The Rival Crawler party generator is gone for now.** It needed 24 supporting
  tables that no importer group offered, so in most worlds it sat permanently
  disabled without explaining why. Kept on the `rival-crawlers-shelved` branch.
- **Two empty compendiums retired.** Nothing ever wrote to `patrons-and-deities`
  or `languages` — gods and patrons arrive as roll tables, and languages point
  at the system's own. An empty one is removed when you load the world; one you
  have put something in is left alone.

## [0.15.1] — 2026-08-26

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **The Duelist's Taunt now remembers itself.** *"When an enemy misses you with
  an attack, you have advantage on attacks against that enemy next round."* A
  talent nobody remembers mid-fight, because it depends on something that
  happened on somebody else's turn. Now an enemy that misses a character with
  Taunt hands them advantage against **that** enemy — not its friends — until
  the end of their next turn, and a short card says so when it arms. When they
  attack that enemy the advantage is on the roll, with the reason printed on the
  roll card, so it never has to be remembered or argued about. Attacking does not
  use it up; it lasts the full duration. Two rulings are baked in and both follow
  the rules as written: advantage and disadvantage **cancel**, so a Duelist who
  is also at disadvantage rolls normally rather than having the disadvantage
  quietly replaced; and a blow turned aside by **Parry** counts as a miss, since
  the talent says the attack *misses instead* — so parrying arms Taunt. The
  duration is measured against the combat's own turn order, and a miss during
  your *own* turn doesn't burn the duration on the turn you are already in.
  Duelists already in your world are recognised without a re-import. One
  setting, **Automate the Duelist's Taunt**, turns it off.
- **The Duelist's Parry is now a button, not a note on the sheet.** *"Once per
  day, an attack of your choice that would hit you misses instead."* Because you
  choose *after* seeing the blow land, this could never be automatic — so when
  an attack hits a character who has the ability, a **Parry this attack** button
  appears on that attack's card for their player and for the GM. Using it spends
  one of the day's uses, announces that the attack missed, and strikes the
  damage total through on the original card so nobody applies it out of habit.
  If the GM was quicker than the player and the damage has already landed, it is
  given back — and given back correctly. Shadowdark clamps HP at zero, so a
  Duelist on 3 HP hit for 7 lost three points and not seven; Parry returns the
  three that actually left, rather than handing them a profit. A hit that
  dropped them also takes the downed state with it: the defeated marker and the
  unconscious condition are cleared, while anything true *before* the blow —
  already prone, already defeated — is left exactly as it was. Needs the
  system's **Enable Targeting** setting, which is what tells an attack roll
  whose AC it was rolling against; without a target there is no "you" for the
  attack to have hit. Duelists already in your world are recognised without a
  re-import. One setting, **Automate the Duelist's Parry**, turns it off.
- **The Delver's Scavenger talent now rolls itself.** *"When you expend the
  last of a consumable item you've carried since your last rest, roll a d6. On
  a 5 or 6, you regain one use of that item."* Until now that arrived as rules
  text on the sheet and nothing more, so it only happened when a player
  remembered it. Spend your last torch — burn it out, drink your last potion,
  loose your last arrow — and the d6 rolls, a card shows the face and the
  success range, and on a success the item comes back at one use. A recovered
  light source returns unlit with a full burn time, so it is a torch again
  rather than a spent one. **Master Scavenger** widens the range to 4-6, and a
  second copy to 3-6, which is where the Delver talent table stops it; a Delver
  already at 3-6 who rolls 10-11 again should reroll, which stays a GM call at
  level-up. Two settings: **Automate the Delver's Scavenger** and **Scavenger
  covers ammunition**, the latter separate because arrows decrement on every
  ranged attack and fire far more often than gear does. Delvers already in your
  world are recognised without a re-import. Note that Shadowdark records no
  difference between using a consumable up and getting rid of one, so selling
  or gifting your last torch can also pay out.

### Fixed
- **A player could mint luck tokens through an owned NPC.** The luck relay
  authorised the giver by ownership alone, and players routinely own NPCs —
  familiars, mounts, hirelings. An NPC data model has no `useLuckToken`, so the
  optional call returned `undefined` rather than `false` and sailed straight
  past the refusal written to stop exactly this: the giver lost nothing, the
  receiver was credited anyway, and the query answered *ok* every time it was
  sent. Both ends are now gated on a Player actor, and any falsy spend counts as
  a refusal. Those refusals also never reached the player who pressed the
  button — they were raised on the GM's client for a relayed give, so the GM
  read *"X has no luck token to give"* while the player saw nothing. The
  sentence now goes to whoever asked.
- **Blanking a GM initiative box wrote a permanent 0.** `Number("")` is 0, not
  NaN, so the finite-number gate read a cleared field as a deliberate zero — a
  real, storable initiative that sorted the member last, counted them as having
  rolled, and could not be unset from anywhere in the tab. Emptiness is now
  checked before coercion: blank means "no change", and the stored value is
  re-rendered.
- **A dead enemy's turn stalled the crawl strip on nobody.** The strip drops
  defeated enemies while leaving them in the combat tracker (the tracker is what
  end-of-combat loot and the session recap read), so when the turn pointer landed
  on one, every card dimmed and none lit — it read as nobody's turn until the GM
  worked out they had to click past a corpse they could no longer see. Those
  turns now skip themselves, on exactly the rule that hides the card: no card, no
  turn. It fires whether the enemy was already dead or dies partway through its
  own turn, and PCs are never skipped — a downed PC keeps its card and its turn.
  Foundry's own **Skip Defeated** setting is not a substitute: it only knows the
  tracker's defeated marker, and Shadowdark 4.x stamps that from one place,
  `applyDamage`. An enemy dropped to 0 HP by a sheet edit or an effect gets no
  marker at all on a plain install, and where a companion module restores the
  old auto-marking it arrives a beat late and only on the GM client that made
  the change — so the skip reads HP, which is already true when the card
  disappears. If *every* remaining combatant is dead the pointer stays put
  rather than rolling rounds forever.
- **Monster token art never applied on a server the module was installed on.**
  Applying token art reported success — *"Applied token art to 213/244
  monsters"* — while a server error appeared alongside it and no art changed.
  The generated art mapping was written to the module's `data/` folder, which
  ships in no release, and Foundry does not create a missing upload target: it
  raises an error and reports failure *without throwing*, so the module carried
  on, switched the compendium overlay on, and pointed it at a file that had
  never been written. The directory is now created first, a failed write is
  treated as a failure rather than announced as a success, and the mapping has
  moved to the module's `storage/` folder — the one directory a module update
  preserves. Previously the mapping was wiped by every update, so token art
  silently reverted until someone thought to re-run Apply; existing mappings
  are migrated to the new location automatically on load. **This changes the
  manifest, so relaunch the world** (a browser reload is not enough) and, if
  your art had stopped applying, run Apply once more.
- **Importing a class glued the page's own header into a feature's rules
  text.** Every Delver's Scavenger read *"…you regain one use of that item.
  Delver Class"*, and it was not just the Delver: all nine Western Reaches
  classes carried it. Book pages print the class's name as a running header,
  and where that header falls in the page's column flow decides what it damages
  — seven classes had it glued onto the end of a feature (Duelist/Parry, Green
  Knight/Rooted, Kyzian Archer/Kyzian Quiver, Monk of Yag-Kesh/Fist of the Moon
  God, Necromancer/River of Death, Paladin/Inspiring Presence), and two had it
  land in the class's flavor text instead (Roustabout, Wyrdling). It is
  title-case prose, so it read as an ordinary sentence rather than as a caption.
  The header is now dropped wherever it appears; parsing is otherwise
  unchanged, byte for byte, across all nine classes. The sweep needed the class
  name to find the header, though, and one page does not hand it over: on the
  Duelist page (Western Reaches pg 42, reprinted in City of Masks pg 15) the
  header prints in the middle of a column, so a copied page *starts* with the
  flavor. Pasting one into the Importer Hub named the class "Spinning swordsmen
  and fast-", dropped that line from its flavor, and left Parry reading *"…that
  would hit you misses instead. Duelist ClassDuelist Class"*. The name now comes
  out of the header itself when the heading isn't the first line, and a header is
  recognised by its shape whichever way the name was resolved — so a bare page
  paste imports the same as one started from an Unlock button.
- **Class features ended with the page's parting quote.** The last feature on a
  class page ran on into the flavour quote printed at the bottom — the Duelist's
  Taunt closed with *"Have I told you about the time I defeated a baron…"*, the
  Roustabout's Surprising Guts with *"I knew I should have stayed home today!"*,
  and the Necromancer's River of Death with a half-swallowed *"The dead don'"*.
  The quote and its attribution are ordinary prose, and the talents caption that
  sits between them and the feature had already been claimed by the talent
  table, so nothing marked the end of the rules text. A line that opens with a
  quote mark now closes the feature list, which is where the page ends anyway.
- **Every new Duelist rolled up holding a free Rapier and Falchion.** Character
  creation issued both, 20 gp of swords, before the player had spent a copper.
  Some classes come with a weapon that is part of the character — the Wyrdling's
  Pseudopod, the Monk of Yag-Kesh's Strike — and the module ships those so they
  land on the sheet at creation. It also ships stat lines for the Western
  Reaches weapons a class can wield, purely so the wield list and the merchant
  know what a Rapier is; those had been going out as gifts too, which also
  handed the Paladin a Lance and the Necromancer a Stave. The two kinds are now
  told apart: natural weapons are still granted, priced gear goes on the shelf
  to be bought. Classes already imported are corrected on the next world load,
  with no re-import — an existing character keeps whatever is on their sheet,
  since by now they may well have paid for it.
- **The class importer said "text only" for talents it was about to wire.** A
  talent-table row whose mechanics the module supplies rather than the book —
  the Delver's *"You gain 2 gear slots and an additional Trusty Gear"*, which
  imports as Deep Pockets with a working +2 gear-slot effect — was labelled as
  plain text needing hand-wiring. Rows like that now read **real talent**, and a
  row that only gets a name and no effect says so instead of claiming no talent
  matched.
- **A feature's bullet list flattened into a run-on in the import preview.** The
  Delver's Trailblazer lists five things you have advantage on; the preview
  showed every word but none of the structure, which reads like a broken import.
  The preview now keeps the paragraphs and bullets the parser found.
- **Unlocking an ancestry's names imported six rows of prose instead of a
  hundred names.** Every Western Reaches ancestry — Dwarf, Elf, Goblin,
  Half-Elf, Half-Orc, Halfling, Human, Kobold — unlocked into a broken card
  flagging *"values 3, 6-8 have no row"*. Those pages print the names table's
  `d10` column down the middle of two columns of prose, so a straight read of
  the page interleaves them: four of the ten faces come out glued to a sentence
  (`ORIGINS 3`) and only the six bare ones survive as rows. The names themselves
  were never read at all. The importer expands these tables from their two
  syllable columns — 10 prefixes × 10 suffixes = a d100 of whole names — but it
  only recognised the two shapes a **clipboard** copy produces, and the module's
  own page reader emits a third: both column labels joined onto one `Part 1
  Part 2` line, and each row joined into `Den- -dor`. That shape is now
  recognised, so an unlock claims the whole block — the stranded die faces
  included, which is what stops the prose table being minted beside the real
  one — and yields the full hundred: *Dendor, Dengrim, Denror…*
- **Every ancestry's Trinket table ended result 49-50 with a line from the
  page.** Rolling a 49 or 50 gave you *"Goat hair blanket PCs may start with one
  trinket; it is free to carry."* Those tables print in two columns, and the
  book sets that aside in the gap between them — so it lands between column
  one's last row and column two's first. The importer strips the caption and the
  repeated `d100 Details` header that mark the column break, and once those are
  gone the aside is indistinguishable from a row that wrapped onto a second
  line, so it folded onto the row above. A line stranded in that gap is now
  dropped with the header it belongs to. A genuinely wrapped row is still
  joined: a wrap resumes mid-phrase, uncapitalized and unpunctuated, where an
  aside is a whole sentence.
- **…but that drop was too eager, and could swallow a table's footnote.** As
  first written it stripped a stranded line above *every* piece of page
  furniture it removed — including bare page numbers, where the line above is
  ordinary table text rather than an aside. Only a repeated caption strands an
  aside, so the drop now happens there alone. It is also no longer silent: when
  a line is removed this way the strip note names it, because a row that wrapped
  at a sentence boundary looks exactly like an aside and nothing in the text can
  tell them apart. If it was table text, paste it back.
- **Another module's name tables made an ancestry look already imported.** With
  a third-party ancestry module installed, *Elf Names* showed up pre-imported
  and pointed at **Character Names: Shadow Elf** — a d20 table from *Unnatural
  Selection* — so the row could never be unlocked and opening it gave you
  someone else's names. Ancestry name tables import under their own convention,
  *"Character Names: `<Source>` `<Ancestry>`"*, and the check for one only asked
  whether an existing table's name **ended** with the ancestry. Nothing looked at
  what came before it, and a world with extra ancestry content in it is full of
  names that end in *Elf*. The part before the ancestry now has to name a book
  the module actually knows — and, when the check is asking on behalf of a
  specific book, *that* book. This also fixes a quieter case with no third-party
  module involved: *Half-Elf* ends in *Elf*, so importing Half-Elf's names used
  to tick Elf's row off too.
- **An ancestry's names took the wrong name when pasted with its trinkets.** A
  names table borrows its ancestry from a neighbouring caption, but only ever
  matched the plural *"Trinkets"*, while the caption the books actually print is
  singular. The result was a table called *"Western Reaches - Goblin Trinket
  Names"* — which the ancestry sheet's **Random Name Table** dropdown does not
  list, because it only shows tables named *"Character Names: …"*. Both
  spellings now resolve, as does a page that splits the caption in two (a
  `DWARF` heading at the top and a bare `NAMES` above the table), so the table
  arrives as *"Character Names: Western Reaches Goblin"* and shows up in the
  dropdown.

## [0.15.0] — 2026-08-17

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **The Crawl Order tab is now the combat tracker, for a party out of combat.**
  It was a plain list with three buttons; it is now the same tool your table
  already knows. The rows are core's own tracker rows — portrait, name, and an
  initiative box the GM can type into — so a member with no roll yet offers the
  **same d20 button** the combat tracker does, and the character holding the
  turn gets combat's own highlight rather than a lookalike. The footer is
  combat's too: **previous round · previous turn · End Crawl · next turn · next
  round**, with a player seeing a single **End Turn** button while the turn is
  theirs. Clicking a row selects that character's token. Two of those controls
  are new to the module: stepping the turn *back* (which steps the crawl round
  back with it when it crosses the top of the order, so an accidental advance
  undoes cleanly) and stepping the crawl round back on its own — a counter
  correction only, which deliberately does not un-refill movement or un-roll an
  encounter check, because neither of those can be taken back. Matching the look
  is not a copied stylesheet: the tab wears core's `combat-sidebar` class and
  renders core's markup, so it inherits Foundry's tracker styling and any theme
  applied to it.
- **The out-of-combat order now has a sidebar tab of its own, under Combat.**
  Foundry tracks turn order in the sidebar and has nothing there for a party
  moving out of combat, so the rolled order only ever existed on the crawl
  strip — fine while you are looking at the map, less so when the strip is
  behind a window or you simply expect turn order to live where turn order
  lives. A **Crawl Order** tab now sits one icon below **Combat**, listing the
  order as portrait, name and initiative: the current turn-holder outlined in
  the accent colour, anyone who still owes a roll dimmed with a `—` where their
  number will go, so it is obvious at a glance who is holding the round up. Its
  header carries the same three controls as the strip — roll for everyone
  unrolled, advance the turn, reset initiative — under the same rules, so a
  player sees the advance only on their own turn and the GM's controls appear
  only when they would do something. Right-click the icon for a floating copy,
  as with any core tab. The tab exists only while a crawl is running: end the
  crawl and the icon goes too, handing the sidebar back to Chat if you were
  looking at it. It is a second view, not a second tracker — rolling on the
  strip fills the tab, advancing in the tab moves the strip's highlight.
- **Roll out-of-combat initiative for the whole party in one click.** Starting a
  crawl round meant clicking each card's d20 in turn, and with five or six
  members that is five or six clicks to reach a state the strip only acts on
  once *everybody* has rolled. The GM now gets a dice button above the round
  number, in the same column as **Next Round**, that rolls for every member who
  hasn't rolled yet — one chat card each, through the same system roll path and
  the same `1d20 + DEX + initiative bonus` as the per-card dice, so the totals
  are indistinguishable from rolling them one at a time. Members who already
  have a number are skipped, which makes it safe to press again after a
  latecomer joins the roster. It is GM-only (a player rolls their own card), it
  appears only while somebody still owes a roll, and it leaves as the last roll
  lands — the same reason each card's dice gives way to its rolled number.
  **Reset Initiative** brings it back with the cards' own dice. A second click
  arriving while the batch is still landing is refused rather than queued, so a
  double-click cannot roll anyone twice.

### Fixed
- **The GM's out-of-combat advance arrow was a dead button before the party had
  rolled.** It sat in the crawl badge from the moment a crawl started, but there
  is nothing to advance until every member has an initiative — clicking it did
  nothing, gave no reason, and read as a broken control rather than an
  unavailable one. It now appears only once the order is live: every member
  rolled, and somebody holding the turn. That is the same condition the movement
  lock engages on, so the arrow and the lock arrive together. The player side is
  unchanged — a player still sees it only while the turn belongs to a character
  they own, and the GM still re-checks that ownership when the request lands.

## [0.14.0] — 2026-08-16

### Security
- **Any player could act as the GM, on any character, in nine more handlers.**
  The same flaw the downtime fix below closed ran through the whole module: every
  player action travelled on the raw module socket, which authenticates nothing,
  and the GM authorized it from a `userId` field inside the message. Because
  Foundry's `testUserPermission` returns OWNER unconditionally for a GM, and
  `game.users` is readable by every client, a player naming any online GM's id
  passed every ownership check there was. Live-verified on 14.365 from a real
  player account: one socket message spent another character's coins and put the
  goods on their sheet. The same trick could sell another player's magic sword,
  claim loot onto a character you don't play, take a luck token off someone
  else's sheet and put it on your own, and teleport any token on the map back to
  its turn-start position. Shop buys, sells, catalog buys and gambles, loot and
  coin claims, item drops and pickups, luck-token gifts and movement rollbacks
  now travel as Foundry user queries, where the server states who sent the
  message, and every one of them requires the sender to own the character (a GM
  may still act for anyone). **GMs must reload their Foundry tab after
  updating.**
- **Item drops were worse than the rest: naming the GM skipped the entire
  check.** The drop handler guarded its authoritative re-read with "unless the
  sender is us", so a message claiming to be from the GM did not merely pass
  validation, it deleted it, and the payload's own item data was baked into a new
  world Actor and a Scene Token. Both are documents a player cannot create.
  Live-verified: a player account created an actor and a map token of its own
  naming and artwork. The item is now always re-read from the source character
  and the quantity always clamped to the stack that is actually there, with no
  "skip when it's us" branch left to impersonate into. A drop carrying no source
  character (the Loot Generator's *Drop on Ground*) is GM-only, because there is
  nothing to re-read.
- **One player could block every other player's actions, with a message blaming
  the GM.** The stale-tab handshake asked over a broadcast, so every client saw
  another client's ping, and nothing checked that the answer came from a GM.
  Live-verified: a listener on one player account made four of five probes from
  another client report *Your GM's Foundry tab is running Shadowdark Enhancer
  0.0.0 and yours is 0.13.1*, freezing loot claims, purchases and downtime while
  the GM was demonstrably current. Reloading did not help, because the attacker
  answered again. The ping and pong are gone: a query that the GM's build cannot
  answer is itself the stale-tab signal, and it comes from the server.
- **Any client could publish a fake price list to the whole table.** The
  shop-availability broadcast carried the entire inventory and every client
  acted on it without checking who sent it, so a player could push a price list
  into everyone's window. The Buy button stayed real: the victim clicked
  expecting 1 gp, the GM charged the true price, and the victim's own coins
  moved. The transaction-result broadcast was forgeable the same way, firing an
  invented "X bought Y for Z" on every screen. Availability is now a
  payload-free "the setting changed, go re-read it" nudge, so a forged one
  achieves an idempotent re-read of what the GM actually saved, and transaction
  notices are sent to each player over the authenticated channel, where the
  receiving client can confirm a GM really sent them.
- **A player could sell into a shop the GM had never opened.** Buy, catalog buy
  and gamble all refuse when there is no live shop; sell read the ratio through
  a `?.` that swallowed the missing context and completed at the default 50%.
- **Luck-token gifts were processed twice in a two-GM world.** The handler
  checked "am I a GM" rather than "am I the GM doing the work", so a world with a
  second connected GM ran it on both clients. In pulp mode the giver was charged
  twice for one gift. Every player action now confirms this client is the primary
  GM before acting — which matters more than it first appears, because the sender
  of a query chooses who receives it. A player could otherwise send the same
  request to each connected GM in turn and have it performed once per GM: two
  luck tokens debited, two claimed items created, two dropped tokens, two
  rollbacks. Worlds with an assistant GM or an always-on watchdog client were
  exposed to that on every relayed action, not just luck.
- **A player could settle a downtime attempt with somebody else's dice, or with
  their own dice from an hour ago.** The GM read the roll total off whichever
  chat message the incoming payload named, checking only that the same user had
  authored it — not that the message was a downtime roll, belonged to that
  character, that activity or that attempt, nor that it had not already been
  used. Any earlier high roll settled the attempt; live testing turned a 25 on an
  out-of-combat initiative roll into a success against DC 12. Each pick now mints
  a one-shot token that the **Roll it** button stamps into the roll message
  alongside the character and slot; settlement checks all three, checks the
  message speaks as the same character, and spends the token so it cannot be
  offered twice. A refused roll writes nothing at all — no fee, no ladder
  progress, no result, no card.
- **Downtime actions took the sender's word for who they were.** Picks, rolls and
  effect choices travelled on the raw module socket, which authenticates nothing,
  and the GM authorized them from a `userId` field inside the message. Naming the
  GM's id passed every ownership check, so any client could resolve another
  character's pending reward; the roll path had no ownership check at all. The
  three actions now travel as Foundry user queries, where the server hands the
  GM's client the sender's real identity, and every one of them requires the
  sender to own the character (a GM may still act for anyone). **GMs must reload
  their Foundry tab after updating** — a tab left open on the old build keeps the
  old listener alive until it does.

### Fixed
- **A card's action menu stopped opening once the strip redrew underneath it.**
  The menu panel is a child of the strip, so any redraw — an item update, a
  combat turn, a character taking damage — deleted the panel while the code went
  on believing it was still open for that character. Hovering the same card then
  did nothing at all; the menu came back only after hovering some *other* card
  first, which reads as the strip having randomly stopped working. It now
  notices the panel is gone and rebuilds it.
- **Saving a session threw away its downtime and renown.** The archive kept eight
  of the recap's arrays and silently dropped the rest, so a session you saved at
  the end of the night reopened from **History** with no downtime attempts and no
  renown changes — and exported to Discord without those sections too. Everything
  the window can show is now archived. The end-crawl prompt also counts them when
  deciding whether to offer **Discard**: an evening of nothing but downtime and
  carousing used to look like an empty session.
- **Two GMs awarding renown at once lost one of the awards.** Renown is adjusted
  by reading the current value, adding the change and writing the sum back, and
  "GM-only" is not the same as "one client" — a world with an assistant GM, or
  with an always-on watchdog client, has more than one. Both would read 5, both
  would write 6, and two separate `+1` awards left the character on 6 with both
  of them written into the recap. Awards made on a GM client that isn't the
  primary one are now handed to the primary GM, which re-reads the character and
  applies the *change* rather than a total, one award at a time. The queue matters
  even with a single GM: saving a character waits on the server, so two awards
  fired in quick succession could overlap on one client too.
- **Renown claimed a carousing bonus the module never applied.** The wiki, the
  award dialog and the roster tooltip all said the bonus applies to reaction rolls
  *and* carousing event rolls. The first half was true — the Encounter Roller's
  **Recognised here** toggle adds it — but there is no carousing roll anywhere in
  the module for the second half to attach to, so nothing was ever added. The
  wording now says which one is automatic and which one you apply yourself. The
  numbers are unchanged.
- **Downtime training could advertise a free-text answer and then refuse it.**
  The three "new weapon or armor" slots record a descriptive Talent, so the
  option buttons are only what the gear packs happen to hold — but a name that
  wasn't in an index had nowhere to go, stranding a paid success. Those slots now
  carry `Not listed? Type it:` with a text box and a **Train with this** button
  under the presets. Typed names are trimmed, capped at 60 characters and
  stripped of markup before they become an item name and a chat line; the presets
  are unchanged, and no other slot accepts free text.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Wands and scrolls now cast from the crawl strip.** The strip's **Spells** tab
  listed only memorised spells, so a wand or a scroll — the way most of the party
  gets to cast anything — meant opening the sheet. Both now appear there: a wand
  lists every spell it holds, a scroll the one it carries. Each row is named for
  the *spell* and carries a small wand or scroll icon, with the item's own name in
  the tooltip, so `Fireball` off a wand reads apart from `Fireball` off a scroll.
  Clicking casts through the system's own `castSpell` with the item attached, so
  its rules still apply: the scroll is spent, a wand can break on a critical
  failure, and a non-caster may use both *if* the GM has ticked that character's
  **Allow all magic items** box. The tab follows the character sheet's own rule
  (`canUseMagicItems`), so a plain non-caster does not get one — the system would
  refuse the cast. What the character sheet hides, the strip hides — lost
  spells, burned-out wand charges, broken wands, and anything stashed or
  unidentified.
- **Out-of-combat initiative now holds a turn, not just an order.** A rolled
  order sorted the crawl strip's cards and stopped there, so the party knew the
  order and then tracked whose go it was out loud. The strip keeps the turn
  itself now: once *every* member of the crawl roster has rolled, the order goes
  live, the top of it takes the turn, and that character's card lights up with
  the same highlight combat mode uses — the strip reads the same either side of
  an encounter. A partial order is not an order. Nothing engages until the last
  member has rolled, so a party mid-roll is never half in a turn structure and a
  member who hasn't rolled is treated the way a token outside a combat is. The
  turn is kept against the character rather than the token, so it survives a
  scene change exactly as the order does, and it is cleared by **Reset
  Initiative** (right-click **Add Tokens** on the bar) and at both ends of a
  crawl.
- **The player whose turn it is can advance it.** Only the GM could move the
  table on, in combat and out, which made every player's turn end with a request
  across the table. An arrow now sits beside the crawl round number on the strip,
  and in combat beside the round badge. A player sees it only while the turn
  belongs to a character they own; a GM always sees it and may advance for
  anyone. The button is a filter on what to *show*, never the decision: a
  player's click travels to the GM as an authenticated Foundry query, and the GM
  re-reads the current holder from its own state and re-checks ownership before
  anything moves, so a message naming somebody else's turn is refused. A player
  may never advance across a round boundary — the last combatant's advance, or a
  turn order that would roll into the next round, is answered with *"The GM
  advances the next round."* — because rolling the round is a GM control that
  fires wandering-monster checks and movement refills. Refusals say which one
  they are (*"It isn't your turn."*, *"No combat is in progress."*, *"No
  initiative order is rolled yet."*) rather than failing quietly. An advance
  already in flight disables the button, and the GM client refuses a second
  advance of the same turn while one is still landing, so a double-click — or a
  player's relayed request arriving just as the GM clicks — still moves the
  table exactly one turn.
- **A full cycle of the party rolls the crawl round.** Advancing past the last
  character in the order wraps back to the top, and that wrap *is* the round: it
  advances the crawl clock, refills every member's movement budget and runs the
  wandering-monster check, the same as pressing **Next Round**. A one-character
  order rolls the round on every advance, since that character's turn ending is
  the whole cycle. Establishing the turn at the top of a fresh order is not a
  wrap and costs nothing. The crawl clock is called a **Round** everywhere now —
  the bar badge reads `Crawl · Round 3` — because a character's turn and the
  crawl's own clock were both called a turn, and with the party now taking turns
  inside a round the two needed different names.
- **Lock movement out of turn**, an opt-in setting, **off** by default. On, a
  player may only move the token whose turn it is: in combat, the current
  combatant; out of combat, the holder of the rolled initiative order. GMs are
  never locked, tokens outside the combat or off the crawl roster are never
  locked, and updates that don't change position — vision, light, elevation
  alone, flags — are never touched. Out of combat the lock needs a complete
  order and a live holder before it engages, and it fails *open* without them: no
  order and no holder mean no turn to enforce, and a lock that freezes the whole
  table because its own state is half-written is indistinguishable from a broken
  module. That does mean a member who never rolls keeps the lock off for
  everybody, which is a deliberate trade — the missing roll is visible on the
  strip as an unrolled card, where a silently frozen party is not.
- **Carousing now lands in the Session Recap.** Shadowdark Extras runs carousing;
  this module never did, so a night at the tavern was the one downtime activity
  that left no trace in the session log. Its results are now mirrored into a
  **Carousing** block on the renamed **Downtime & Carousing** tab, and into the
  **Copy for Discord** export. Both of that module's carousing modes are read —
  Original's d8 outcome with its single benefit, and Expanded's d8-to-XP with its
  d100 benefit and mishap rolls — detected from the results themselves rather than
  the mode setting, so a carouse rolled before the GM flipped that setting still
  reads correctly. Grouped per carouse rather than per player, because the tier
  and its cost were bought by the whole party. Nothing is written back: no rolls,
  no actor changes, no edits to that module's own Carousing Log journal. The block
  appears only when Shadowdark Extras is active with **Enable Carousing** on.
  Each carouse is *copied* rather than read live, because that module's overlay
  holds one carouse at a time and resetting it for a second round of the evening
  erases the first.
- **Carousing renown is attributed properly.** Shadowdark Extras now hands its
  carousing renown to this module rather than writing the field itself, so a
  mishap appears in the log as its own sentence — *"A nobleman overheard your
  joke"* — with a **Carousing** tag beside it, instead of as an anonymous
  adjustment. A module that cannot delegate can describe its write in the update
  options instead (`{ "shadowdark-enhancer": { renown: { reason, source } } }`),
  or pass `silent: true` for a data migration, which is a move rather than a
  change in anybody's fame. A hint is honoured only on a GM-initiated update: a
  player owns their own character, and an untrusted `silent` would otherwise hide
  a self-edit. Log rows now carry a provenance tag whenever a reason supplies the
  row text, so Carousing, Downtime and a GM's own award are told apart at a glance.
- **Renown changes made outside the module are logged too.** `system.renown` is
  the Shadowdark system's field, so the sheet's own input, a macro and other
  modules all write it — and the log recorded only changes routed through this
  module, which made it a record of our awards rather than of the character's
  renown. The case that bit in practice: **Shadowdark Extras' carousing** applied
  its renown with a bare `actor.update`, so a mishap reading "-3 renown" moved the
  sheet and left no trace. An `updateActor` watcher now catches any change we did
  not make and logs it as *Changed outside the module*, with no chat card, since
  whoever wrote the value already reported it. Our own awards are told apart by
  the ledger row riding in the same update, so nothing is logged twice.
  Carousing itself does better than that fallback: it now hands its changes to
  this module, so a carousing row reads as the mishap's or benefit's own wording
  tagged **Carousing** rather than as an anonymous adjustment — and removing a
  result posts a reversing entry instead of rewriting the row. The watcher remains
  the catch-all for sheet edits, macros, and older Shadowdark Extras builds.
- **A new character's renown is set from their Charisma modifier, without a
  click.** Previously the starting value existed only as a **Start at CHA mod**
  button somebody had to remember to press. The seed is attempted when the
  character is created and again the first time their Charisma changes, because
  the two ways a character arrives differ: the Character Builder and the level-0
  funnel write the abilities as part of creating the actor, while **Create Actor**
  makes a character on the model's default 10s and gets its real scores minutes
  later. A seed of exactly +0 therefore does not count as spent. It runs once per
  character ever, on the active GM only, and refuses any character whose renown is
  already non-zero or who already has a log entry — a stat fix or a curse late in
  a campaign cannot reset somebody's fame. New **Starting renown from CHA**
  setting, on by default. **Start at CHA mod** still works and now overrides both
  the setting and the once-only rule, for characters made before this existed.
- **Every renown change is now logged on the character, permanently.** The
  Session Recap only records while a session is running, so a change made between
  sessions — or with no recap started — survived only as a chat card, and chat
  gets cleared. Each character now keeps its own ledger: what moved, the total it
  produced, the reason, the source, the GM who applied it, the player who owned
  the character at the time, and when. Read it in the **Renown** dialog under
  **Renown log**, collapsed by default, grouped one section per player with their
  net change. The row is written in the *same actor update* as the number, so the
  two cannot disagree — a change that failed to apply leaves no row behind. Each
  character keeps its last 50 changes, since the log lives on the actor document.
  `renown.history(actor)` and `renown.historyByPlayer()` on the API.
- **Pit fighting, from Cursed Scroll 2.** A new **Pit Fighting** entry in the
  Crawl Bar's **Forge & Loot** menu sets a bout up in the book's order — the
  offer first, then the secret twist, and only then who steps up: roll the venue,
  roll the stakes against the **party's** average level, say whether it's a solo
  or group bout, settle the danger, draw the foe, and check for a twist. Each
  line can be rolled on its own or picked instead. The stakes go against the
  whole party because the offer exists before anyone volunteers; a fractional
  average rounds to nearest and shows you the unrounded figure beside it.
  **The danger level is yours** — the book gives the GM the stakes *and* the
  venue and then leaves the call, so the dropdown arrives pre-set to what the
  stakes suggest and changing it redraws the foe from the encounter table that now
  applies. **The twist stays hidden** until you press Reveal, including when it
  turns out to be nothing: a hidden line that always meant trouble would tell the
  table something. The one twist with a mechanical consequence — a donor raising
  the stakes — moves the *prize* table without making the fight deadlier, since
  the fighters accepted on the danger you already set. Afterwards, mark it won or
  lost, roll the prize for the tier actually fought for, and apply the fame, which
  goes through the same single renown write path as everything else. Documented in
  [docs/wiki/Pit-Fighting.md](docs/wiki/Pit-Fighting.md).
  The descriptions all come from **your own book**: venues, twists, prizes and
  foes are read out of the fourteen CS2 tables you import, and a table you haven't
  imported yet is **named in the window** with a link to the importer rather than
  filled in with wording of ours. CS2 prints no renown value for a bout, so the
  default is a point for a win and nothing for a loss, for you to change —
  deliberately not scaled by stakes, which would read as a rule that isn't there.
  Lethality is not automated: the danger level picks an encounter table, and what
  happens when a fighter drops stays a ruling at your table.
- **Pit fight foes go on the map.** The drawn encounter row is now read as
  creatures rather than left as a line of text, and a **Place** button drops them
  on the current scene one per click, walking the row in order and naming what
  the next click will drop. Names are matched the way CS2 writes them against the
  way Shadowdark files them — `Gt. centipede` finds *Centipede, Giant*, counts
  and the pg. 39 footnote star come off, and `Wyvern (chained)` looks for
  *Wyvern* while keeping *chained* as a note. A creature you don't own stays
  listed and marked, and Place puts down the rest.
- **An arena, as a scene — and it knows which venue you rolled.** An **Arena
  map…** button offers twelve bundled battle maps and builds the one you pick as
  a scene: the map on a grid sized to its own printed squares at 5 ft, darkened
  for a night bout. The maps offered *first* are the ones matching the venue you
  just rolled, under a heading carrying that venue's own text — roll a *luxurious
  private arena owned by a noble* and the private arenas sit at the top, already
  selected. Every other map stays right beneath under **Other maps**: the book is
  explicit that any scene of your own works exactly as well, so a venue you
  overrode must not lock away the map you actually want. Maps are named for the
  venue they stand in for rather than the product they were sold as, so the list
  reads *Large Arena* where the shop reads *Greybanner Coliseum*, and CREDITS.md
  lists the two side by side. Each map is its own scene and is reused every
  time after, so the map you dressed is the map you get back. The maps are
  2-Minute Tabletop's, used under CC BY-NC 4.0 (see CREDITS.md); the book prints
  no battle map of its own.
- **A two-level Tavern Cellar for the shadiest venue.** The lowest venue row is a
  *shady back alley or tavern cellar at night*, and the cellar half of that had
  no map — so it is on the list now like any other: pick it and you get a vault
  floor with, twenty feet above it, a fighting pit whose opening looks down into
  the vault below rather than onto blank colour. It is built on Foundry v14's
  native scene levels, with a *Cellar Stair* region spanning both floors, so
  walking a token onto the stair has Foundry offer to move it between them
  instead of you dragging it between two separate scenes. (Only on a **walked**
  move — a displaced or ruler-dragged token passes straight through.)
- **A pit fight now survives closing the window.** The bout is stored in the
  world rather than held in the window, so you can set the offer up, close it to
  run the combat on the map, and come back afterwards to the same stakes, venue,
  foe and fighters, with the prize still to roll. Previously closing the window
  threw the whole bout away — and since the reveal card carries only the twist,
  there was nothing left anywhere to say what the fight had been for. Only *New
  offer* discards it.
- **The census can see arena monsters now.** CS2's encounter tables are
  three-column creature grids typed `other`, so the monster census skipped them
  before reading a row, and their cells (`Rookie*`, `Canyon ape*`) are shapes its
  name scanner could not match. It now recognises creature matrices from the
  table manifest and reads their columns by position, so **Rookie**, **Hero** and
  **Canyon Ape** are reported under their source until you import them. Row text
  is also read from a result's `name` as well as its description, which is where
  authored tables actually keep it.
- **The Forge & Loot button says what is behind it.** Its tooltip still named the
  original three tools, so the five added since — Party XP, Downtime, Pit
  Fighting, Renown and Session Recap — were listed nowhere until you opened the
  menu. It names all eight.
- **Renown, the fame track.** The number was already on the character sheet —
  the system owns `system.renown` — but nothing read it. It now means something.
  A new **Renown** entry in the Crawl Bar's **Forge & Loot** menu opens a GM
  dialog listing every party character with their renown, the band it puts them
  in (`≤3` Unknown, `4–7` Locally known, `8–11` Known name, `12+` Celebrity),
  what that band means at the table, and the `+0` / `+1` / `+2` / `+3` bonus it
  grants. Award or dock from the same dialog with a reason, with the book's
  triggers offered as suggestions, or press **Start at CHA mod** to set a
  character's starting value. Renown has no floor and is allowed to go negative.
  Gaining a level is the one trigger wired automatically, controlled by the new
  **Renown on level-up** setting; reaching level 1 is excluded, since character
  creation writes it. Every change — a GM award, a level-up, or one of the two
  Downtime outcomes that move renown — now goes through one write path, posts a
  chat card and is logged to the Session Recap, whose **XP** tab is now
  **XP & Renown** and whose Discord export gains a `## Renown` section. New API
  namespace `game.shadowdarkEnhancer.renown`. Documented in
  [docs/wiki/Renown.md](docs/wiki/Renown.md).
- **The Encounter Roller can add a renown bonus to a reaction roll.** Under the
  CHA stepper, a **Recognised here** toggle and a picker for whose renown
  applies, defaulting to the party's most renowned character. The toggle is
  **off by default**: a character adds the bonus only somewhere they would
  plausibly be known, so it stays the GM's call per roll rather than an
  automatic add. When it is on, the result card and the chat card both show the
  arithmetic and the reason (`Renown +2 — Eliara is Known name here`).

- **An activity nobody can pay for cannot be picked.** A slot whose fee is
  beyond the character's purse renders dimmed with the shortfall spelled out,
  for example `Costs 50 gp per attempt — you're 19 gp 9 sp short`, and its
  **Choose** button is dead. Free slots are never blocked. The block lifts on
  its own when the character gains the coin, with no reopening. The same check
  runs again when the die is pressed, since a purse can empty in between: no
  fee, no roll, and the pick survives so the character can try once they can
  pay. Previously the dice were rolled and posted to chat before the fee was
  found wanting, which read as a roll that simply did not count. There is no GM
  override on any path, including picking or rolling for an absent player. The
  remedy is to add coin to the sheet.
- **Downtime, the between-crawls activity window.** A new **Downtime** entry in
  the Crawl Bar's **Forge & Loot** menu opens a
  window covering the 25 downtime activities across **Spiritualism**,
  **Skulduggery**, **Martial Training** and **Magical Research**. Pick a book,
  pick a character, press **Attempt**: the fee is taken from their purse
  *before* the roll (per attempt, win or lose, per RAW), the check is rolled at
  Advantage / Normal / Disadvantage, and a chat card reports the total against
  the DC with the outcome. **Every row names its own ability and DC** as a chip
  (`CHA DC 9`, `DEX DC 15`, `INT/STR/DEX DC 15`, `Spellcasting DC 12`), because
  the section header can't speak for Skulduggery, which mixes CHA and DEX rows
  in one activity. A **failed attempt walks that slot's DC one rung down
  the ladder** (`9 · 12 · 15 · 18 · 20`) for the next try and a success resets
  it, tracked per character and shown on the row as `DC 12 (was 18)`, with a
  **Clear DC progress** button to wipe it. Activities gate themselves: Martial
  Training is tiered by class hit die (d4 / d6 / d8+) behind a **Training tier**
  dropdown that defaults to the character's own, labelled `d4 — this character`,
  and Magical Research is hidden for non-casters and prints **both** of the
  book's subsections under their real headings, **INT or CHA Spellcasters** and
  **WIS or CHA Spellcasters**, with the inapplicable one visible but dead and
  its reason beside the heading. A CHA caster belongs to both
  lists in the book, so that character gets an **Arcane** / **Divine** toggle
  that decides which subsection is live,
  remembered on the actor instead of a guess. Successes worth renown or XP offer
  an **Apply** button rather than writing silently, and the rumor result offers a
  signed **+1** / **−1** pair plus a party dropdown, because a rumor can cut
  either way. Every card carries the line *"Luck tokens cannot be spent on
  downtime checks."* Downtime fees are mirrored into the Session Recap as
  `Downtime: <slot label>`. New API namespace `game.shadowdarkEnhancer.downtime`.
  Documented in [docs/wiki/Downtime.md](docs/wiki/Downtime.md).
- **A GM can set the DC credit by hand.** Beside every row's DC there is now a
  **−** / **+** stepper, GM-only and never shown to players. **−** grants one
  rung of credit, **+** takes one back, and both clamp to the same ladder bound
  the automatic failure walk uses, so a hand-set DC can never leave the ladder.
  The row still reads `DC 15 (was 18)`, so credit is always visible rather than
  buried in a flag. This is for the attempt that happened away from the tool: a
  failure rolled in play, or a session you ran straight from the book, should
  still walk the ladder down, and a ruling you want back should not cost you that
  character's whole history via **Clear DC progress**. Automatic step-down on
  failure and reset on success are unchanged.
- **Browse any Martial Training tier.** The **Training tier** dropdown lists
  **d4**, **d6** and **d8+**, defaulting to the character's own tier and marking
  it `d4 — this character`. A GM may attempt any tier. A player may switch to
  read another one, but its controls stay dead with the reason naming the tier
  they actually train at, so browsing never becomes taking. A hit die the module
  can't read still refuses to guess: every tier shows, all dead, with the note
  saying why.
- **The downtime log, in two places.** Every resolved attempt is now recorded.
  The [Session Recap](docs/wiki/Session-Recap.md) gains a **Downtime** tab
  holding one row per attempt, grouped by controlling player and newest first,
  each group carrying a `2/3 · 30 gp` subtotal of what landed and what it cost,
  and it exports under its own **Downtime** heading in the Discord markdown.
  Separately, a persistent world JournalEntry called **Downtime Log** collects
  the same attempts beyond the session, at the Journal root with no folder,
  created GM-side the first time anything is recorded, grouped under a heading
  per real-world day with **newest day first and newest row first within a day**.
  It is found by an internal flag and never by name, so renaming it is safe and a
  journal you happen to name the same is never adopted. Deleting it is safe too:
  the next attempt makes a fresh one. Logging runs **after** the result is
  committed, so a logging failure can never cost somebody a paid roll, and an
  attempt still owing an effect choice is logged as it rolled rather than waiting
  on a pick that may never come. **The fee mirror into Purchases stays**, which
  is deliberate double entry: Purchases is the money ledger that feeds the spend
  totals, the Downtime section is the narrative record of what was tried.
- **Downtime at the table: everyone picks, everyone rolls.** The GM presses
  **Start session** and picks the book, which pins for the whole table. A chat
  card announces it with an **Open Downtime** button, and players open their own
  window (their own characters only). Each slot row now prints its **full
  unlocked outcome text**, so a player reads what an activity does before
  committing, then presses **Choose**. Advantage is declared at pick time, not at
  roll time. The GM presses **Lock & unlock dice** and every player gets a
  **Roll it** button. **The dice are the player's own**: the roll executes on
  their client under their speaker, so their dice colours and roll history are
  the ones that show up, and only the message id travels back. The GM side then
  reads the total off the chat message and recomputes DC, cost and gating from
  the skeleton, never trusting a number from a player's payload. A live panel
  shows every character's pick, their declared advantage and their result, with
  **Clear** to drop a pick, **Re-open picks** to go back a phase, **Roll for** to
  cover an absent player (the card is marked `(rolled by the GM)`) and **End
  session**, which greys the announcement card to **Downtime ended**. Working
  solo without a session is unchanged. New world setting `downtimeSession`
  (internal, not in Configure Settings) and five new API entries:
  `startSession` · `endSession` · `lockRolls` · `releaseRolls` · `sessionState`.
- **Downtime outcomes now actually happen.** Inside a session a success is
  applied rather than described. Straight away: renown for church favor and
  rumor (with a target picker, since a rumor cuts both ways), **+2 XP** which
  also raises Shadowdark's own level-up prompt once the character is at the
  threshold, the two "advantage on your next…" outcomes as real labelled Active
  Effects (the divine one carrying 3 uses, and neither self-decrementing, so
  deleting it stays a deliberate act), the Potion of Healing, and the extortion
  swing. Where the book asks you to choose, the result card asks too. Weapon
  training writes real attack and damage effects onto the weapon you name and
  records what it granted, so the same award can't land on the same weapon twice.
  The damage-die step edits the weapon itself, capped at d12 and twice per weapon.
  Training with something new creates a `Training: <name>` Talent, free text
  allowed, because Shadowdark has no proficiency field to set. Create
  scroll / wand / potion fabricates the real item, with a wand refused while an
  unbroken one of that spell is carried. The spell trade swaps an embedded
  spell for a same-tier replacement in one click. **An option you can't take is
  greyed out with its reason on hover, never hidden.** Outcomes Shadowdark models
  no mechanic for (lay low, hide out, both crimes, the talent reroll, cleansing
  with no flagged curse) print a GM-adjudication note instead of faking one.

- **Downtime outcomes unlock through the Importer.** As everywhere else, no
  sourcebook prose ships. The module carries the skeleton only (activity names,
  compressed slot labels, DCs, which slots cost gold, and the renown or XP a
  success is worth) and every outcome sentence comes from a GM paste. The
  Importer Hub gains a **Downtime** import type: pick the **Book**, paste the
  pages from your own copy, **Parse** to read `Matched 25 of 25 slots.`, then
  **Unlock outcomes**, which confirms with
  `Downtime (Cursed Scroll 6): 25 of 25 entries unlocked.` It is the one import
  type that writes a world setting (`downtimeContent`) instead of creating
  documents, and the one **Auto-detect** deliberately does not recognise, so a
  downtime page pasted under Auto lands in **Skipped**. The parser matches inside
  each activity's own block and has a rescue pass for the interleaving that
  two-column PDF copies produce, and it never assigns a line by resemblance.
  Anything it cannot place is listed back to you under **Lines nothing claimed:**,
  alongside **Still unfilled:** for the slots that got no text. Pasting the wrong
  book is caught by the authority wording (*Cursed Scroll 6* says City Guard, the
  *Western Reaches* says authorities). The hub's Manage tree gains a **Downtime**
  node with one row per book, showing a state chip (`Unlocked (25/25)`,
  `Partial (12/25)`, `Locked`) and an **Unlock** button that seeds the paste flow.
  Double-clicking an unlocked row opens the Downtime window. Re-unlocking a book
  replaces that book's stored text and leaves the other book alone. The two books
  differ on price (`10 gp × level` per attempt in Cursed Scroll 6, a flat `50 gp`
  in the Western Reaches) and on one slot, minor crime, which the Western Reaches
  does not charge for.
- **A locked book shows its title and nothing else.** The Downtime window no
  longer renders locked material greyed out. A book you haven't imported is a
  single card carrying the title, its page cite, and an **Unlock via Importer**
  button that opens the hub pre-seeded. No activity sections, no slot labels, no
  DCs, no costs, because an outline of a book's tables is still a reading of that
  book's tables. With nothing imported the window body is just those cards, header
  and footer included. A partial unlock shows what came through plus one count
  line (`N entries did not unlock.`) and never names what is missing. The Manage
  tree follows the same rule and reports counts only.

### Fixed
- **Double 1s on a reaction roll are now always hostile.** The rule was never
  implemented: a raw `2` with a `+5` CHA modifier came out *Suspicious*. It is
  now applied before the band ladder, so no modifier can rescue it, and the
  roller says why on the card.
- **A player's action no longer vanishes into a GM tab running old code.** Loot
  claims, shop transactions, downtime picks and rolls, and item drops all get
  handled by the **active GM's** client. A GM who had left a tab open since
  before the module was updated was running a build with no listener for the
  newer actions, so a player's click landed nowhere: nothing threw, nothing
  logged, the button just did nothing. Every one of those relays now pings the
  active GM and compares module versions *before* sending. A stale tab, a
  mismatched version, or no GM online, and the player is told —
  *"Your GM's Foundry tab needs a reload before downtime actions can land."* —
  naming both builds when the versions differ. A proven GM is cached briefly so
  a burst of clicks costs one round trip; a failure is never cached, so the very
  next attempt after the GM reloads goes straight through. A blocked loot claim
  hands its button back rather than leaving the item looking claimed. Only the
  **active** GM answers the ping, so an always-on second GM client can't vouch
  for a stale one. Luck-spend logging is deliberately left unguarded: the reroll
  has already happened on the player's own client, so a stale GM costs one line
  in the Session Recap rather than a lost action.
- **PDF text extraction could quietly move a word between columns.** Column
  detection looked for the widest empty band in a histogram of word *centres*,
  and a column's ragged right edge leaves exactly the same gap a gutter does —
  so on a page whose left column runs short, the split landed inside that column
  and handed its last word to the other one. The page still read cleanly and
  still parsed to a perfect score; only the stored text was wrong. Detection now
  measures where the page's *ink* actually is, which tells a ragged edge (still
  crossed by the long lines above and below it) from a real gutter (crossed by
  nothing but the odd full-width heading). Checked page by page across all seven
  books, it now agrees with an independent second opinion on 343 of 642 pages
  where the old code managed 210, and it splits far fewer pages that should have
  been left whole. Grabbing text also warns you now when a split runs through
  words or sits well off the page midline, so a doubtful page says so instead of
  failing silently.

### Changed
- **The Merchant Shop honours a downtime extortion.** A character who succeeded
  at **Extortion: 25% price swing** gets **25% off** their next purchase **or**
  **25% more** for their next sale, whichever comes first. It is armed on the
  character rather than the shop, so it never reprices anything for the rest of
  the party, and it is spent only once a transaction has actually landed (a
  purchase refused for want of funds leaves it armed). Both the charged price and
  the transaction's chat card name it.

## [0.13.1] — 2026-07-26

### Changed
- Added the prescribed Shadowdark RPG Third-Party License attribution to the
  shipped README and credits.

## [0.13.0] — 2026-07-26

### Fixed
- **Boat sheet edits weren't saving.** The sheet's template wrapped its fields
  in a second `<form>` inside ApplicationV2's own form, which disconnected every
  input from the save handler — so lowering a boat's HP (and everything else)
  reverted on close, and the damage-derived Repair cost never moved off 0. The
  template root is now a plain container, so edits persist. The window's built-in
  Toggle-Controls and Close icons were also invisible (blacked out by the sheet's
  dark-ink rule) and are now light on the dark title bar.

### Changed
- **Boat properties match the Western Reaches book exactly.** The property list is
  now Crew / Fast / **Row Galley** / Unseaworthy / Weapons — CS3's *Oars* and
  *Portage* are gone (WR dropped them). Existing boats migrate automatically (the old
  `oars` flag becomes Row Galley; Portage is removed), so nothing is lost.
- **Only siege weapons appear on a boat's Weapons tab now.** Mounted weapons are
  classified by a flag, not by item type, so ordinary weapons carried aboard stay in
  Cargo instead of masquerading as siege weapons. Dropping a weapon onto the Weapons
  tab mounts it as a siege weapon (home-brew welcome); non-weapons are turned away.
  WR's limits — up to two siege weapons, trebuchets on galleons only, a Weapons
  property to mount — warn but don't hard-block (the GM adjudicates). Actor/item names
  in the attack dialog and chat cards are HTML-escaped, and a boat keeps a single
  captain (assigning a new one steps down the last).

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Crew roles on the boat sheet — Captain & Gunner.** Each occupant on the
  Passengers & Crew tab gets a role selector (Passenger / Captain / Gunner / Crew),
  shown as a badge. The **Gunner** is auto-selected as the operator when you fire a
  siege weapon. **Captain, Gunner, and Crew** all count toward the boat's *4+ trained
  crew* requirement (plain Passengers don't); the Overview shows the **Crew aboard**
  total — assigned working occupants plus a **Hired crew** number for abstract NPC
  hands — and warns when a vessel is short. The **Captain** appears in a new **Command** box on the Overview with a
  **Right the ship** button — an *optional Cursed Scroll 3* rule (Western Reaches
  boats sink rather than capsize), clearly labelled as such: a DC 20 STR check
  rolled with the captain's STR, at advantage for a Sea Wolf captain (**Seafarer**).
- **Import the Western Reaches siege weapons + mount them on boats.** The four
  siege weapons (Ballista, Catapult, Crossbow (heavy), Trebuchet — *WR p119*)
  import through the standard paste → preview → commit flow as Shadowdark
  **Weapon** items in `sde-items` (Importer Hub → Manage → **Vehicles → Siege
  Weapons**). As with every unlock, no stats are bundled — the table is read from
  your own WR PDF. Each import also materializes the **Blast** and **Exploding**
  weapon properties (real Property items, so they list on the weapon sheet, with
  the rule text read off the page) and a **Siege Weapon Ammunition** item (1 gp,
  2 slots) the weapons point at. The Boat sheet gains a **Weapons** tab: drag a
  siege weapon from a compendium onto it to mount it (kept out of the Cargo tab),
  and each mounted weapon has **Attack** and **Damage** roll buttons, so a boat
  fights with its weapons like any other actor. **Attack** rolls as a crew member:
  add the operator to the boat's Passengers, then Attack rolls `1d20 +` that
  actor's Shadowdark ranged attack bonus (their DEX modifier, plus any attack
  bonuses) — matching the designer's ruling that the operator uses their ranged
  attack bonus. The Attack dialog also picks a roll mode (**Normal / Advantage /
  Disadvantage**); the untrained-**Disadvantage** option supports Kelsey's house
  rule that a character not proficient in all weapons fires a siege weapon at
  disadvantage. **Damage** rolls the weapon's own die, including multi-die
  formulas (e.g. a siege 3d6).
- **Import the Western Reaches boats as ready-made Boat actors.** The Importer
  Hub's Manage tree gains a **Vehicles → Boats** section with an **Import**
  button per boat (Canoe, Galleon, Junk, Longboat, Raft, Rowboat, Sailboat,
  Sloop), cited to *WR pg 118*, plus a macro-friendly
  `game.shadowdarkEnhancer.actors.importBoats()` API for the bulk import. In
  keeping with the suite's sealed-content contract, **no stats are bundled** —
  the importer grabs the boats table from your own Western Reaches PDF and
  parses it (handling the book's split-column table layout), falling back to a
  paste box, then creates the actors in a **Boats** folder (skipping any that
  already exist). Boat actors gained a **cost** field, shown on the sheet.

### Changed
- **The Boat actor sheet now matches the system's own sheets.** It was a plain
  ApplicationV2 window that followed the client's dark theme; it now wears the
  ShadowDark chrome — parchment body, black `SD-header` with the ShadowDark
  logo and the vessel name, `SD-nav` tabs, and `SD-box` sections — with the
  vital stats (HP / AC / Movement / Passengers) as their own boxes down a left
  rail and the detail sections filling the right. The window is titled by the
  vessel's name and carries inline **Sheet** and **Prototype Token** header
  buttons, so a Boat reads as the real actor it is.

### Fixed
- **Dragging an item onto the canvas left a second, purposeless image beside
  the pickup token.** The item-drop handler ran too late in Foundry's
  `dropCanvasData` chain and returned its "handled — stop here" signal from an
  `async` function, which Foundry cannot honour (a Promise is never the literal
  `false` the hook checks for). Another module's item-drop handler (Monk's
  Active Tiles, with its *drop item → tile* option enabled) had already fired
  and dropped a stray **Tile**. The handler is now synchronous and hoists
  itself to the front of the drop chain, so it claims the drops it owns and no
  duplicate image appears; item drops the enhancer doesn't handle fall through
  untouched.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **A new world's shop is stocked out of the box.** "The Merchant - Base" is
  loaded as the live shop the first time a world loads, so the **Buy** tab has
  the core gear in it before you configure anything. This happens once: a world
  that already has stock is left alone, and once you've emptied or replaced the
  shop it stays that way. Load either shipped merchant again whenever you like
  from **Manage → Saved Merchants**.
- **Gamble can roll on any table you own, not just world tables.** The source
  picker now lists every roll table in the world *and* in every compendium —
  including the suite's own `sde-tables` — grouped by where they live and
  labelled with the package they came from. (The dead "Loot Level 1–10" options,
  inherited from a loot generator this module has no equivalent for, are gone.)
- **Table rows that print a family of objects now roll out to the actual
  object.** A treasure row like *"Meteorite 1d4: 1. lute, 2. viol, 3. harp,
  4. flute"* is not an item — it's a prefix plus a die that picks which item.
  Both the Gamble and the Loot Generator now roll that die and hand over
  *Meteorite harp* as a real treasure item. A comma before the die marks the
  option as a property rather than the noun, matching how the books print it, so
  *"Mithral Bottle, 1d4: 1. wine…"* gives *Mithral Bottle (wine)*.
- **Double-click a book in Source PDFs to read it.** Every other Open-PDF button
  needs a page cite, so the library itself — the one screen listing your books —
  had no way to just open one. Now it opens at page one in Foundry's viewer.
- **Source PDFs takes books that aren't Shadowdark's.** Pick **➕ Another book…**,
  name it, upload: a third-party adventure, a homebrew supplement, anything you
  want to read or pull text from inside Foundry. Your books sit in the library
  beside the rest, open on double-click, and appear in **Extract from PDF**.
  Re-uploading under the same name replaces that book rather than adding a
  second; to remove one, delete its page from the **Shadowdark Source PDFs**
  journal.
- **Double-click anything in the Manage tree to open it.** An imported table,
  item, class, monster or boat opens its own sheet, so the library is somewhere
  you can actually reach your content from rather than a list to read.
- **Filter the Manage tree to what you still need.** New **All · Still locked ·
  Imported** buttons above the tree. *Still locked* drops every row you've
  already imported — and the folders that are left empty by it — so what remains
  is exactly your to-import list; *Imported* does the reverse for reviewing what
  you have. When a filter leaves nothing, it tells you ("Nothing left to unlock
  — everything in this list is imported") instead of showing a blank panel.
  Switching filters is instant: it reshapes the view without re-running a census.
- **A Cartesian import now tells you what it's about to create.** Cartesian and
  Compound share a preview, and it described only the Compound behaviour — the
  opposite of what Cartesian does — while never saying how big the result would
  be. In Cartesian mode the section is now labelled as such and each table shows
  *"Expands to 36 rows (6 × 6), rolled as 1d36 — one row per combination"*, with
  the note making clear that the grid above is the columns you're combining, not
  the table that gets created.

### Fixed
- **Gambling on a table of text rows paid out nothing.** The gamble read each
  drawn row through a field that is empty on tables which store their text the
  way Foundry now expects, so every text row came through blank — no coins, and
  no items at all. Rows are now folded into loot with **the Loot Generator's own
  rules**, so a table gives the same thing however you roll it: linked items,
  coins parsed out of currency rows, priced valuables fabricated as treasure,
  and anything else printed on the card as what you rolled instead of a bare
  *"No items"*.
- **A gamble could charge for a table that no longer exists.** The table was
  resolved *after* the cost was deducted, so a source pointing into an
  uninstalled compendium took the player's gold and delivered nothing. The table
  is resolved before any money moves, and a draw that fails refunds the cost.
- **Gamble entries in the shop log wore the shopping cart.** They're logged as
  purchases so the session recap still totals the spend, but the log now marks
  them with dice. Existing log entries pick this up too.
- **The importer's Tools menu was unreadable, then unreachable.** Each item's
  hint overflowed its own button and was drawn on top of the next one, so
  nothing looked like it belonged to anything; items now size to their content,
  with the hint aligned under its own title and the PDF actions separated from
  the backup pair. The menu was also clipped by the hub's scroll container
  whenever the window was shorter than the menu — with Manage collapsed, the
  bottom items simply vanished — so it now renders above everything, flipping
  above the button when there's more room there.
- **The Source PDFs window opened nearly as wide as the screen** (its widest
  line was a long PDF filename). It opens at a sane width, is resizable, and
  each book's filename sits under its name instead of stretching the window.
- **The Western Reaches and Cursed Scroll 6 carousing tables were missing, and
  the Core one had no row at all.** All three books print a *Carousing Event* and
  a *Carousing Outcome*, but only CS6's Outcome was listed — WR's two were left
  out deliberately, because the census matched tables by name alone and one
  book's copy would have marked another book's row as imported. The census now
  reads the source off the table's name, so every book lists its own: **Core**
  (pg 92 / 93), **Western Reaches** (pg 236 / 237) and **Cursed Scroll 6**
  (pg 28 / 29), each with the parsing recipe its layout needs — WR and CS6 print
  a ten-row Event table (30 gp → 4,000 gp) where Core prints seven.

  Which book a table came from is read from the **flag stamped on it at import**,
  not from its name, so a table you imported before any of this still counts for
  its own book however it's named. Only a table with no flag *and* a name several
  books share can't be attributed — rename it `<Book> - <Table>` or re-import it.
- **Importing a table two books both print offered to replace the other book's
  copy.** Sixty-seven catalog entries share a name with another entry —
  *Carousing Event* is in three books, *Rumors* in all seven, and Core alone
  prints *Wealth* twice (NPCs, Rival Crawlers). Every one was created under the
  bare printed name, so the second import landed on the first's table and the
  commit dialog asked whether to **replace** it. Say yes and one book's rows
  overwrote another's. Each now imports under a name that identifies it —
  *"Western Reaches - Carousing Event"*, *"Cursed Scroll #1 - The Gloaming
  Rumors"*, *"Core Rulebook - NPC Wealth"* — gaining only as much as it needs to
  be distinct, and the conflict check no longer treats a different book's table
  as the one you're importing. Names no other entry uses are untouched.

  The same guard sits at the **commit** now, not just in the catalog window: a
  table whose name is already taken by another book is filed under its own book
  whichever screen you imported it from, so a plain paste with a Source set
  behaves like a catalogued import.
- **A book's table could be reported missing, or open the wrong book's copy.**
  One book was spelled four ways across the code and the data — `pgwr`,
  `Western Reaches`, `Cursed Scroll #6` (with a #), `Cursed Scroll 6` — and each
  screen knew a different subset. A Cursed Scroll 6 table imported and stamped
  as such read as **missing** because neither its flag nor its name matched what
  the census recognised, and double-clicking Western Reaches' row in the Manage
  tree opened Cursed Scroll 6's table instead. All four spellings now resolve to
  one key, and a row opens the table stamped with **its** book — which is also
  the only way to find a copy imported before the naming convention, since those
  carry no book in the name at all.
- **The Carousing Outcome table lost every row with a "–" in it.** Roughly half
  the table: on *Western Reaches* pg 237 and *Cursed Scroll 6* pg 29 the rows
  where a character takes no mishap read `5 - 1 -10 3`, and the leading `5 -` was
  parsed as a die range (5 to 1) rather than "roll 5, no mishap". Those rows
  landed nowhere, and the importer reported the gaps without being able to
  explain them. Both books' tables now import complete — 25 rows, no warnings —
  which also retires a standing note that Cursed Scroll 6's copy needed hand
  fixing after every import.
- **The Core Rulebook's Carousing Event table imported as seven empty rows.**
  Its Cost column comes out of the PDF as one block, separated from the events
  by a page number and an entire sidebar, so a cost-anchored parse produced
  *"30 gp | |"* seven times with the page furniture swept into the last row. It
  now reads the page by column position, and — because that table has no die
  column — uses the shape's own idea of what a row looks like to tell a real row
  from a wrapped line. All seven rows import with their cost, their full event
  text (which wraps both above and below the cost line in the book), and their
  bonus.
- **The importer's "should be full die coverage" warning cried wolf, and said
  nothing useful when it didn't.** A complete table was reported as broken
  because the parser had noted what it did with the paste's heading lines —
  those notes no longer count against correctness. When something *is* wrong the
  banner now names it: *"values 49, 97-100 have no row"*, *"rows 3 and 4
  overlap"* — rather than a fixed phrase sitting next to a row count that looks
  perfectly correct.

### Changed
- **The Party XP window's Label field lost its "(shown on the chat card)"
  hint** — the chat card shows it, which the card itself makes obvious.

## [0.12.0] — 2026-07-22

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Monster Creator level guidelines, in-place editing, and a token-HUD quick
  adjust.** The Creator now answers "what should a level-N Shadowdark monster
  look like?" A new **Level Baseline** section shows the target AC, HP, attack
  count/bonus, damage die, and ability band for the chosen level, computed from
  the 244 monsters in `shadowdark.monsters` (a settings menu lets a GM view and
  **Recalculate** the guidelines against their own world — shipped defaults and
  a GM rescan run the same algorithm). **Open in Creator** hands an existing
  monster to the full editor and **Save** now writes back to that actor instead
  of making a copy — items reconcile by type and name, so an untouched attack
  keeps its id. A token-HUD **quick adjust** panel re-levels a selected monster
  in place — shifting its ability scores into the target level's band and
  rewriting the printed stat block — with a one-click **Revert** that restores
  the actor exactly.
- **Party delivery in the Loot Generator — no more forced recipient.** Each
  rolled result's **Give** dropdown now defaults to **Party (claim in chat)**
  (Give then posts the shared claim card instead of requiring a player), and a
  new **Drop on Ground** button puts the whole result on the canvas — every
  item becomes a pickup-able token and the coins a pile, clustered at your
  controlled token or view centre — so the players decide who takes what. It
  replaces the per-result coins-only **Drop Coins** button (the toolbar's
  **Drop Coins…** prompt is unchanged).
- **Real controls for loot drops.** A world **Loot drop chance (%)** setting
  (default `50`) replaces the hard-coded 50% roll, and every NPC sheet gains a
  GM-only **Loot** header button (visible while the feature is on) to pick a
  specific loot table and/or a per-NPC drop-chance override — the actor flags
  the feature always read but that previously had no UI.
- **Loot drop mode.** Choose between the classic **per defeated NPC** drops
  and **per encounter (one card)**: a single chance roll and at most one card
  for the whole combat, generated at the highest-level defeated NPC's level
  (that NPC's per-NPC overrides apply, so a boss's custom table wins). The
  card's source line lists the defeated monsters.

### Fixed
- **The Encounter Roller's default source list pointed at a compendium that no
  longer exists.** Shadowdark 4.x renamed its bundled monster pack
  `shadowdark.bestiary` → `shadowdark.monsters`, so a fresh world's Browse NPCs
  tab started with one dead source that silently contributed no monsters. The
  default now names the real pack, and worlds that had already toggled their
  source pills — whose stored list still names the old pack — are repaired
  automatically at load. The repair preserves your pill order and collapses the
  entry if you had already added `shadowdark.monsters` by hand, so nothing gets
  browsed twice.
- **Combat-end loot drops no longer double-post in multi-GM worlds.** The
  drop handler ran on every GM-level client (including an always-on assistant
  GM), so each rolled and posted its own cards; it now runs only on the
  active GM, matching the guard the loot claim, merchant, and session-recap
  handlers already used.
- **The Magic Item Forge window scrolls again when Core-mode content is taller
  than the screen** (window capped at 95vh with the root column scrolling,
  matching the importer hub).
- **Selling to a merchant now restocks correctly when the GM has no shop
  window open.** The restock step read the shop mode from the GM's own open
  window instead of the published transaction context, so a headless active GM
  (window closed, or a second GM serving a player's sell request) filed an
  actor-mode sale into the compendium shop inventory instead of back onto the
  merchant. Restock now uses the same authoritative context as stock updates.
- **Monster census category filter regained its word boundaries.** The
  "zone … encounters" category-row filter contained literal backspace bytes
  where `\b` regex word boundaries were intended, so that half of the filter
  could never match; junk gap rows it should have suppressed could slip
  through.
- **The class importer's stage-2 paste hint no longer renders a dangling
  sentence.** Before a class exists its internal name is empty, so the hint
  showed "it attaches to ." — it now uses the same display-name fallback the
  Attach button does.

### Changed
- **Dead enemies leave the crawl strip.** An NPC combatant that is marked
  defeated or drops to 0 HP no longer takes up a card in combat mode — the
  strip shows who is still standing. The combatant stays in the combat
  tracker untouched, so end-of-combat loot drops and the session recap still
  see it, and healing the NPC above 0 HP (or clearing the defeated marker)
  brings the card back.
- **Loot drops on combat end are now opt-in (default off)** — automatic loot
  cards don't fit every Shadowdark table. The setting was also renamed from
  "Enable loot drops" to **"Loot drops on combat end"** and its description
  now says what it actually gates (it previously described the coin-pile /
  canvas feature). Worlds that stored the old value keep their choice.
- **PDF table imports got dramatically more faithful on wrapped layouts.** The
  extractor's coverage audit went from 19 tables needing review to 2: all
  eight Western Reaches prayer generators now reconstruct 6/6/6 (wrapped cells
  that print at the page margin are routed by their terminators instead of
  dropped), the four Wizards & Thieves stakes tables and six Core magic-item
  attribute tables (Type/Qualities/Personality, Tier 1, Curses/Benefits,
  Weapon Bonus) gained parsing recipes, cross-reference matrices recover cells
  that print only one space apart (Interesting Customer), and Core Carousing
  Outcome parses 13 of its 14 rows word-perfectly — the one genuinely
  ambiguous row is now flagged by number instead of committing silently.
- **Magic Forge effects use the Foundry v14 change format.** Forged weapon
  bonuses now author the string `type: "add"` instead of the legacy numeric
  `mode`, eliminating a batch of deprecation warnings (numeric modes are
  removed in Foundry v16). Existing forged items keep working — dedup matches
  by flag, not change shape.
- **Faster startup: heavy tools load on first open.** The importer hub,
  character builder, magic forge, loot generator/setup, encounter roller, and
  token-art manager now parse when first opened instead of at world load. API
  `open()` calls are now async; `api.charBuilder.app` became the async
  `api.charBuilder.appClass()` (see docs/API.md).
- **The Foundry package-browser description now covers the whole suite** (it
  still described only the Crawl Strip).
- **Internal: three new in-client Quench regression batches** — importer
  commit round-trip (never-overwrite/replace-in-place invariants), merchant
  transactions (coin conservation, refusal, restock), and movement budget +
  turn-start rollback. Dev installs with Quench get them automatically;
  release installs are unaffected.
- **Internal: the importer hub was split into paste/commit/manage/shared
  modules** (one ApplicationV2 across five files; behavior unchanged), the
  132-warning lint backlog was cleared and CI now fails on any new warning,
  and `verify.sh` lost its stale sibling-module checks.
- **Internal: in-client regression tests for the combat state machine.** A
  Quench batch (`shadowdark-enhancer.combat-state`) now covers the three
  combat-start flows and asserts every crawl member joins the tracker exactly
  once — the invariant the v0.11.1 fix restored. Dev installs with the Quench
  module get it automatically; release installs are unaffected (the test
  directory doesn't ship, and the loader quietly no-ops).

## [0.11.1] — 2026-07-21

### Fixed
- **Starting combat no longer double-adds the party.** Starting combat from the
  Crawl Bar duplicated every crawl member in the combat tracker (each player
  token appeared twice): the bar's own "add all PC tokens" step raced the new
  v0.11.0 auto-enroll that keeps the party on the strip when combat starts, and
  each side checked for existing combatants before the other's write had
  landed. Combats the bar creates are now flagged so auto-enroll leaves them
  alone (the bar already adds the whole party), and auto-enroll additionally
  self-heals the reverse overlap — if a member token ends up with two
  combatants because the GM toggled party tokens into an external combat,
  the extra copy is removed automatically.

## [0.11.0] — 2026-07-21

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Advance the crawl turn from the Crawl Strip.** The out-of-combat turn counter on the left of the strip is now a live control for the GM — the same **Next Turn** advance that lived only on the Crawl Bar. A small arrow beneath the turn number bumps the crawl forward (committing state and capturing fresh movement anchors exactly as the bar does), so you can keep the round moving without leaving the strip. Players still see a read-only counter.
- **Light sources on the Crawl Strip.** Each player card now shows a small flame, just below the character's name, when that character is carrying a light source — so you can see at a glance who has a torch or lantern going. A **burning** source glows (the flame itself, no box), warming from gold toward red as it nears the end of its hour, with the minutes remaining in the tooltip (players see the countdown only where the system's *"show light remaining"* setting already allows it). An **unlit** source shows a dim ember. Click the flame to light or snuff it: a character's owner (or the GM) can light a carried torch, or put out the one that's burning, right from the strip — if several unlit sources are carried, a quick chooser asks which to light. Toggling runs through Shadowdark's own light flow, so the token's light, the chat notice, and the Light Tracker all update exactly as they do from the sheet, and only one source burns at a time. Cards for characters you don't own show the flame as a read-only indicator.

### Changed
- **Internal: the module's source tree is reorganized by feature.** `scripts/` now
  mirrors the feature list — `crawl-strip/`, `crawl-bar/`, `encounter/`,
  `monster-creator/`, `loot/`, `magic-forge/`, `merchant/`, `party-xp/`,
  `session-recap/`, `importer/` (with `char-content/`, `spells/`, `tables/`,
  `monsters/`, `items/`), `actors/`, `char-builder/`, `monster-art/`,
  `pdf-export/`, and a `shared/` folder for cross-feature infrastructure —
  instead of one 90-file `encounter/` catch-all. 102 files moved with history
  preserved; no behavior change. Nothing user-facing moves: templates, styles,
  assets, settings keys, flags, and the `game.shadowdarkEnhancer` API are all
  unchanged.
- **The bundled art is much smaller, and the unsourced class photos are gone.**
  The Kobold, Halfling, and Human ancestry portraits were resized (≤1024 px)
  and re-encoded to WebP with camera metadata stripped — every bundled
  ancestry portrait is now a compact WebP. The eleven photographed class portraits in
  `assets/classes/` were **removed** — their sourcing was never recorded, and
  the character builder has used the gold game-icons class emblems since
  0.10.0, so nothing in the UI referenced them beyond the optional portrait
  gallery. Together this cuts roughly 14 MB from the module download. The
  gallery's default folders now list only `assets/portraits` and
  `assets/ancestries`; a world that saved the old folder list is unaffected
  (missing folders are skipped).
- **Crawl-strip cards show more of the portrait.** The initiative number, the light flame, and the roll-initiative button now sit just below the character's name (level with the AC line) instead of overlapping the name in the top corners. The initiative number and the luck/movement footer lost their solid backgrounds — they read as text straight over the portrait, matching the flame — and the footer's padding was trimmed, so more of each character's art shows.

### Fixed
- **Re-forging an already-magic item stacked the bonus into its name.** Forging a `+2 Longsword` again — a supported path, and how you upgrade an item — produced `+2 +2 Longsword`, because the new bonus was prefixed onto a name that already carried one. The name is now re-derived from the plain base item, so re-forging that sword at +3 gives `+3 Longsword`, and forging it back down to +0 gives plain `Longsword` rather than a name promising a bonus the item no longer has. Names already doubled by the old behaviour are cleaned up the next time the item is forged. A `+1` that isn't the leading part of the name (a "Sword of +1 Smiting") is left exactly as written. The item's mechanics were never affected — the bonus effects themselves have never stacked.
- **The Crawl Strip's party now follows you across scenes.** Player cards added to a crawl used to be pinned to the scene they were added on — switching to another scene emptied the strip. Membership is now tracked by character rather than by that scene's token, so the same party stays on the strip on every scene, each card binding to that character's token on the scene you're currently viewing. A party member who has no token placed on the new scene still shows a card (as a read-only marker). Out-of-combat initiative rolls follow the party the same way, so the marching order survives a scene change.
- **Wizard-variant caster classes now cast their own short list, not all of Wizard's.** Some Western Reaches classes cast a Wizard *variant* list — the Green Knight "casts druid spells," which in Shadowdark are the Neutral-aligned Wizard spells. The importer used to wire these classes to the **full** Wizard spell list with Wizard's Intelligence, so a level-up Green Knight was offered the whole wizard spellbook cast off INT instead of its ~16 druid spells cast off Wisdom. Such a class is now imported as a **self-contained own-list caster**: it keeps its own casting ability, and the importer tags exactly its variant's alignment-matched spells to the class while **preserving** their Wizard link — so the class's level-up spellbook offers only that list, while the real Wizard (and the spell-list census) are left unchanged. The tagging is **import-order independent** — it runs after class import, after each spell batch, and once on world load, so it also self-heals worlds imported before this fix. Classes whose list names a **real** class (e.g. Knight of St. Ydris → Witch) still borrow that whole class's list as before.
- **Awkward monster statblocks import correctly instead of quietly mangling.** Five gaps found by testing against real core-book statblocks: a **Ch** that your PDF copies out as an `X` or `Z` glyph (`X +2, AL L`) is now read as Charisma — but only where an ability belongs, so a weapon named "X" in an attack line can't be mistaken for one. A **variable statblock** (`LV *`, `HP *` — the Hydra) now ends the statline where it should, instead of swallowing the monster's features while hunting for a number, and flags the field for you to set by hand. A **two-form monster** (the Air Elemental's `AC 17/19, HP 29/42, LV 6/9`) imports as its first form and warns per field with the alternate value, rather than picking one arbitrarily. **Unsigned ability modifiers** (`S 3, D 0`, as the Knight prints them) read as positive instead of failing, and the movement clause survives alongside them. Finally, a monster whose **name wraps across two lines** in all-caps is joined back together, including across a hyphen (`SHIELD-` + `BEARER` → `SHIELD-BEARER`), instead of importing one half-named monster and discarding the other half as an unrecognised block.
- **The Azer and the Salamander imported with no weapon damage at all.** Where a statblock separates a damage die from its rider with a **comma** rather than a plus — the Azer's `(1d10, ignites flammables)` and the Salamander's `(1d6, ignites flammables)` — the importer couldn't read the die, so each monster's *main* attack arrived with an empty damage field while its secondary attack (the crossbow, the iron longbow) came through fine. It flagged the field for review rather than failing outright, so it was easy to miss. Commas are now read the same as pluses, and the rider keeps whichever punctuation the book printed. Checked against 279 real statblocks: those two were the only monsters affected in the whole bestiary. **Monsters imported before this fix are not corrected automatically** — re-import the Azer and the Salamander, or set their damage by hand.
- **The mid-phrase split that 0.10.0 left open in narrow three-column tables is fixed.** 0.10.0 shipped a partial fix and named the case still broken: a row importing as `60 gp | You make | a friend   +2`. The cause was a cell wider than its header — a `1,200 gp` cost under a narrow **Cost** heading — which pushes that row's later columns to the right of where the importer was looking, so it gave up and cut the next cell mid-phrase. The importer now tracks how far a row has drifted from its headers and looks in the shifted position, so the row reads `60 gp | You make a friend | +2`. Blank cells in the mix-and-match grid shapes (Traps / Hazards / Secrets, the Core name generators) are handled correctly, including on the narrow four-column name grids. One case remains where a row can still come through shifted: if a paste's header spacing is too irregular for the importer to read the column positions at all, it falls back to a simpler split that can move a value left when the row above it left a column empty. That fallback reports itself — the preview flags the row (`Roll 2: fewer than 3 columns`) and the grid's filled-cell count comes up short — so review any grid table that flags rows before committing it.
- **Pasting certain lookup tables did nothing at all.** A regression in 0.10.0: if any row of a lookup table (Carousing Outcome and its kin) had fewer columns than the table's header — which happens routinely when a row wraps in a PDF copy, so the second column lands on the next line — parsing crashed outright. The paste box simply sat there: no table, no error, no explanation. This was doubly awkward because the 0.10.0 notes ask you to re-import some tables, and re-importing a lookup table is exactly what triggered it. Short rows now import with the missing cells left blank and the affected row named in a warning.
- **Rollback Movement left the undone path drawn on the map.** After a rollback the token snapped back to its turn-start square, but the movement trail it had just made stayed painted across the scene — the next move looked like it started from the old, already-cancelled position. The rollback now clears the token's recorded movement history (and the leftover ruler drawing) so the map shows a fresh start. Out-of-combat crawl moves, which record no history, are unaffected.
- **Rollback Movement could do nothing, or send a token to the wrong place, when a second GM was signed in.** 0.10.0 made a single GM responsible for answering rollback requests, but the "where the token started this turn" position was only ever remembered by whichever GM's screen advanced the turn — often a different one. A player clicking **Rollback Movement** could get silence, and a co-GM clicking it could send the token to a position left over from an earlier turn while refunding a full move. The starting position is now stored on the token itself, so any GM can undo a move correctly. It also records elevation, so on a multi-level map a rollback returns the token to the floor it started on rather than the right spot on the wrong floor.
- **The Spell Importer remembered the last class you bulk-imported.** After importing a preset spell list (say the Priest list), the class name stayed in the *"These spells are:"* box behind the scenes. Clicking **Unlock** on a different class's spell then tagged the new spells with the old class — the *"import the class the book says"* behaviour restored in 0.10.0 was quietly overridden, and because the stale class resolved fine, nothing warned about it. Starting a fresh unlock now clears the box; choosing a preset list still fills it in as before.

## [0.10.0] — 2026-07-19

**Source-guided PDF import** — the importer recognizes a large range of *Cursed Scroll* and *Western Reaches* content (classes, ancestries, backgrounds, spells, gear, monsters, roll tables) from **your own PDF paste** and files it cleanly, without hand-fixing the text. The module ships only names, source/page citations, formulas, and parsing structure — no rules text, no prepared documents, nothing encrypted. Plus **dedicated Class & Spell Importer workspaces**, **source-PDF deep links**, a much smarter **table importer**, and follow-ups to the **Monster Token Art Manager**.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Magic Item Forge — Core Rulebook tables (Phase 1: weapons & armor).** The Forge gains a **Core Rulebook tables** mode (alongside the unchanged Manual mode) that reads your **own imported** Core magic-item tables from the managed `sde-tables` compendium — exactly like the Monster Generator unlock. Each set shows a live readiness badge (`locked` / `partial` / `ready` / `ambiguous` / `invalid`) with actionable diagnostics and an **Import … from Core Rulebook…** button that opens the seeded Importer Hub (Open PDF / Grab text / preview / strict persistence gate). Phase-1 sets: **Weapon** and **Armor** base recipes (Type + Bonus + Feature), independent **Benefit** and **Curse** riders, and independent **Item Virtue / Item Flaw / Personality Trait** details. Roll (real dice, posted to chat), pick from a dropdown, re-roll, or clear each table; the roll domain is validated range-aware (`1d20`=1..20, `1d16`=1..16, `1d12`=1..12, `2d6`=2..12) with complete, gapless, non-overlapping coverage. Only an **unambiguous whole-result +N (0..3)** from a Bonus table is mechanized — weapons get exactly two transferring Active Effects (`system.roll.attack.bonus.this` / `system.roll.attack.damage.this`, mode ADD), armor sets `system.ac.modifier`; a re-forged base never stacks duplicate bonus effects. Every other selection (Feature/Benefit/Curse/Virtue/Flaw/Personality) is appended as **escaped descriptive text with a visible "apply at the table" marker**; the rolled **Type** is a base-selector *hint only* and is never written into the item. Forged items record **provenance v2** — stable references only (`{manifestId, tableUuid, resultId, range}` + automation summary), never source prose. Base recipes import **all-or-nothing** (a missing/invalid/duplicate child table creates nothing — enforced at the persistence choke point behind both *Commit Tables* and *Commit All*); selections are re-validated against the live pack immediately before creation and any stale/changed selection blocks the forge, leaving state intact. Manual Weapon/Armor/Scroll/Wand forging is unchanged. Potion, Utility, Scroll, and Wand Core-table automation are intentionally **not** part of this phase.
- **Treasure/Loot → Forge handoff.** Loot placeholders now carry a **stable `forgeType`** derived from the item's real Shadowdark type (not just its name), threaded into the Forge seed; legacy cards fall back to name inference for the initial seed only. Cancelling or a failed forge leaves the card unchanged; a successful forge swaps `uuid`/`name`/`img` and clears `forgeable`. Claiming/giving copies the full forged item (effects, identification, provenance, description, properties) exactly once.
- **API (`game.shadowdarkEnhancer.forge`).** New read-only helpers: `forge.catalog()` (async live readiness), `forge.sets()` (set metadata), `forge.buildSetSeed(setKey)` / `forge.buildChildSeed(manifestId)` (Importer-Hub seeds). No persistent raw-prose API is exposed — result text is only ever your own imported content, read live.
- **Metadata fix.** The `core-item-flaw` table manifest page was corrected from `395` to `295`.
- **Export a character sheet to PDF.** Owned Shadowdark player sheets get an **Export to PDF** button in the sheet header (GM or the character's owner only) that fills a bundled form-fillable character sheet with the actor's data — abilities (including active-effect bonuses), attacks, gear and slot usage, spells, talents, languages, and features — and hands you a saved or downloaded PDF. Everything happens **locally**: the file is written through the browser's Save dialog (with a plain download fallback), and nothing is uploaded or sent anywhere beyond loading the module's own bundled template and library. Character data is read from the Shadowdark data model's own computed getters and parsed inertly, so a player's notes can never run code during export.
- **Real Weapon & Armor stats on import.** A dedicated gear parser reads the book tables' actual stat columns — armor AC (worn base / shield modifier / DEX attribute) and weapon damage dice (versatile pairs and two-handed-only included), range, melee/ranged type, and the letter-coded **Properties** column (the WR legend: Sundering, Finesse, Loading, …) — and resolves properties to the `shadowdark.properties` documents the data model stores; codes with no core equivalent (Mount, Charge, Devastating, Obsidian, Sniper) are flagged for review, never silently dropped. All three paste shapes parse: reflowed PDF-viewer copies, comma-separated rows, and the space-separated table columns a single-column PDF extract really produces — table headers, page-footer numbers, and the property-definitions prose are skipped and reported, never minted as items. The **Item Builder** uses it end to end for Weapons/Armor, so the guided Import flow creates mechanically complete gear: stats, matched descriptions, resolved properties, and the char-builder's `source.title` stamp together.
- **Always-on Crawl Bar.** The crawl bar is always present with a Start/End toggle — the separate Start-Crawl screen is gone.
- **Gold class emblems.** The char-builder's class list, header, and preview use gold game-icons.net emblems (CC-BY, per-artist credits in CREDITS.md) instead of photo portraits.
- **Dedicated Class Importer workspace.** Classes — the most complex import type — get their own guided, single-view workspace instead of the generic paste box: the class being built is pinned at the top, **Stage 1** pastes the writeup (name field seeded from the Import click, flavor preserved), **Stage 2** has per-part paste zones for the **talent table**, **titles** (always hand-editable band editor), **spells known**, and **extra tables** (e.g. Corruption) — any paste is routed to the right slot automatically. One **Create** imports everything captured; **Add … to <Class>** attaches tables to an already-created class. A green checklist shows exactly what's on the class.
- **Dedicated Spell Importer workspace.** Spells import organized by the three axes that matter: **Class → Tier → Alignment** ("druid spells are Wizard spells with Neutral alignment"). A bulk "These spells are: [Class][Alignment]" bar, per-spell overrides, a grouped preview, and import writes `system.class`, tier, and the alignment flag the char-builder's spell picker filters on — filed under Spells → Class → Tier → Alignment.
- **Source-PDF deep links.** Unlock buttons and the Class Importer open **your own uploaded PDF** of the cited book at the cited page, inside Foundry's native viewer — writeup pages and the WR titles appendix are both mapped. A **Source PDFs** manager uploads and links a PDF per book (files stay in your world; nothing leaves your machine), with shared `assets/` defaults for every source.
- **Table importer: shape-directed parsing.** Each unlockable table can carry a parsing recipe, so messy PDF copies parse deterministically: **prayer generators** (3-column 3d6 compounds, cartesian-expanded to a visible flat table), **Carousing** lookups (wrapped cells, cost-indexed rows, pattern-anchored columns), **grid shapes** for mix-and-match tables (Traps / Hazards / Secrets, Core name generators), and reflowed single-spaced pastes. A **Cartesian (expand)** button flattens compound generators on demand; a typed `|` always wins over inferred column splits.
- **Table filing overhaul.** Category-first folders (with a custom-folder dropdown), a dedicated *Wizards and Thieves* Core folder, ancestry name tables imported as **"Character Names: <Source> <Ancestry>"** (visible in the char-builder dropdown), and the Talents pack filed under a **Character Options** folder with per-class sub-folders.
- **Shikashi spell icons.** Imported spells get matched icons from the sliced Shikashi set by default.
- **Crawl strip: configurable GM avatar** — click the portrait (or use the setting) to pick the face the strip shows for the GM.
- **Content you import from your own books.** For CS4–CS6 and the *Player's Guide to the Western Reaches*, the module knows the **structure** of the content — names, source/page citations, dice formulas, and parsing/table layout — and **nothing else**: **no readable rules text, no prepared documents, and nothing encrypted are bundled**. You paste the matching section from **your own PDF**; the module recognizes it, applies the right parsing recipe, remaps intra-content links, and imports it idempotently (re-importing never duplicates). Covers **spells** (CS4/5/6 lists, WR Necromancer + Priest lists), **monsters** (CS4/5 bestiaries), **gear** (WR Mithral shields, boats, siege, weapons; CS5 gear), **roll tables** (CS6 Carousing/encounters, WR ancestry Name/Trinket tables, spell-mishap tables, Warbands), the **Half-Elf ancestry**, and the 9 WR **classes** (with titles) + backgrounds. Content shared across books (Delver/Wyrdling/Duelist classes; the CS spells reprinted in WR) can be imported from **either** source's paste. Content the Shadowdark **system already ships** (core spells, base bestiary, legacy Bard) is skipped — you already have it.
- **Imported monsters get token art too.** The compendium-art overlay now skins the enhancer's own imported-monsters pack (the suite `sde-actors` pack, or the legacy `world.shadowdark-enhancer--actors` pack) alongside `shadowdark.monsters`, discovered live — so monsters you import (Cursed Scrolls, Western Reaches, …) can carry token art like the base bestiary. Imported rows are tagged in the manager, and the overlay writes one mapping entry per pack.
- **Visual image browser.** A **Browse** button on every monster opens a searchable grid of *every* token across all installed sources (Monster Manual, Paizo Monster Core, Forgotten Adventures, Community Tokens — 2,000+ files), so a monster with no automatic name-match can still be skinned by hand. A hand-picked image wins over source priority and overrides. The browser **groups by source** (collapsible sections with sticky headers), **zooms** (slider, `Ctrl`+scroll, `Ctrl +` / `Ctrl −`, `Ctrl 0` to reset), filters as you type with a **clear (×)** button, and shows the hovered token's **source · filename**.
- **Pathfinder iconics + auto-detected token modules.** The pf2e game system's 59 **iconic** PC/companion portraits (Amiri, Ezren, Droogami…) are browsable (browser-only — the pf2e *system* ships no monster tokens), and any installed **`pf2e-tokens-*`** module is auto-added to the browser.
- **Per-source token scale.** Each art source is scaled so its tokens fill the grid the way the art intends. Dynamic-ring sources (**Monster Manual**, **Paizo**) are tuned independently on the token Scale-Ratio and the ring-subject fit; flat sources (**Forgotten Adventures**) by a single factor; **Community** art is left at its native scale. Every creature keeps its relative framing — a large monster stays proportionally larger than a small one.

### Changed
- **Generator & Mutator now read your own imported Core Rulebook tables — no shipped catalogue.** The Monster Creator's mutation panel no longer ships a static, source-derived list of effects. Instead it reads the GM's **own imported** *Monster Generator* (d20 × 4 columns) and *Make It Weird* monster-mutations (d12 × 3 columns) matrices from the managed `sde-tables` compendium (via `scripts/encounter/monster-table-runtime.mjs`), matched by the exact per-column `manifestId` flags the importer already stamps (`core-monster-generator:combat/quality/strength/weakness`, `core-monster-mutations:mutation-1/2/3`). Each set unlocks **independently** and only when all of its columns resolve to exactly one valid table (correct `1d20`/`1d12` formula, exact `20`/`12` non-overlapping rows, no empty results); incomplete, ambiguous (duplicate flag), or invalid columns are shown as actionable diagnostics with an **Import from Core Rulebook…** button that opens the seeded importer. Rolled or manually-selected results are applied **conservatively** — exactly one descriptive `NPC Feature` per result, with the text normalized to safe plain text and persisted as escaped HTML. HP, AC, abilities, attacks, movement, name, and spellcasting are **never** inferred or changed. Existing features are preserved.
- **API (`game.shadowdarkEnhancer.mutator`).** `mutator.catalog()` is now **async** and returns the structured `{ generator, mutations }` state (`locked` / `partial` / `ready` / `ambiguous` / `invalid`) with dynamic columns/results instead of a flat array of effects. `mutator.create(baseUuid, resultRefs, customName?)` now takes validated imported-result references `{ manifestId, tableUuid, resultId }` (an optional `createFromResults` alias exists); passing the old static string ids throws a clear deprecation error **before** anything is persisted. "Create Mutated Copy" is now **Create Variant Copy**. New mutated actors record **provenance version 2** — stable references only (`manifestId`, `tableUuid`, `resultId`, `range`, plus `baseUuid`/`baseName`/`createdAt`), never source prose. Old version-1 provenance on existing actors is left untouched and never reinterpreted.
- **Maintenance is automatic now.** Imported-table re-linking sweeps automatically after every monster/item commit (debounced, silent unless rows changed), and the monster backfill runs once per module version on world load. The Manage strip's manual **Re-link / Migrate / Backfill** buttons — and the pre-suite world-migration tools (world tables → suite pack, legacy Loot-pack fold, world-actors migration UI) — were removed. `game.shadowdarkEnhancer.monsters.migrateSuite` remains as a headless API; a world still on a pre-suite layout should run that once (or pass through a 0.9.x release) before relying on 0.10 imports.

### Fixed
- **Magic Item Forge — "Armor Curse" imported the Benefit table and wouldn't validate.** Two bugs: (1) the Importer Hub is a single reused window, and opening it for a new unlock kept the previous unlock's parsed tables, so importing **Armor Curse** right after **Armor Benefit** still showed (and would have committed) the Benefit rows — opening now clears the prior drafts. (2) The `core-armor-curse` manifest listed **11** rows, but the printed table has **12**, so a correct import validated as `invalid` ("Expected 11, found 12") and the Forge refused it — the count is corrected (and its content hash regenerated). Applies to any set the hub is reused for, not just armor.
- **The automatic monster backfill ran once per connected GM.** After a module update, the one-off sweep that brings already-imported monsters up to current import fidelity was gated on "is a GM" rather than "is *the* active GM". On a table with a second GM signed in — including an always-on relay or bridge client — every GM ran the sweep simultaneously, each writing to the same compendium pack and stamping the same world setting. It now runs only on the single active GM, matching the spell↔class sweep beside it.
- **Movement was reset twice per turn, and rollbacks fired twice, when a second GM was signed in.** The movement tracker's combat hooks and its rollback relay ran on every connected GM rather than on the active one. With a second GM online — again including an always-on relay or bridge client — every round or turn change wrote each token's movement flags twice, and a player using **Rollback Movement** had their token teleported back twice and their spent movement refunded twice — writing the same values twice rather than compounding them — with every signed-in GM seeing a duplicate "rolled back to turn start" notification. All three now run on the single active GM. Direct GM actions are deliberately unchanged: starting a crawl, **Next Turn**, and adding members are one physical click by whichever GM made it, so any GM may still perform them.
- **Imported content filed under a shouted source name, and the Manage tree never cleared.** Choosing a book from the **Source** dropdown — or clicking **Unlock**, which fills it in for you — stamped the long label ("Cursed Scroll 1"), while the Manage tree's source list is keyed by the short code ("CS1"). The two never matched: importing the 14 CS1 monsters left the CS1 row still reading *0 of 14* with every Unlock button lit, and added a second, all-caps "CURSED SCROLL 1" row beside it. All eight sources in the dropdown were affected. (This wasn't wholly new in 0.10.0: at 0.9.5 the field was free text suggesting "CS1", which matched, but clicking **Unlock** already stamped the long label even then — 0.10.0 widened the mismatch to every source.) The long labels now fold to the same codes the tree uses, and the Manage tree's counts heal for content imported earlier without needing a re-import. Note the **compendium folders** created by those earlier imports keep their old shouted names — new imports file under the short code, so a world that imported before this fix will see both folders side by side until you merge them by hand.
- **Every imported spell came in as a Wizard spell.** The Spell Importer's *"These spells are: [Class]"* box defaulted to **Wizard** instead of starting empty, and that default silently overrode the class the parser had read from each spell's "Tier N, *class*" line. Pasting the Western Reaches Necromancer list and pressing Import produced Necromancer spells tagged as Wizard, filed under *Spells / Wizard*, and offered to every Wizard in the character builder. The box now starts empty so the parsed class wins; typing a class — or unlocking a preset spell list, which fills the box for you — still applies to the whole batch exactly as before.
- **An Unlock whose PDF grab broke down mid-way failed silently.** Clicking **Unlock** on a class or a gear entry opens the matching workspace and immediately pulls the writeup, price table, or descriptions out of your linked source PDF. The common stumbles already reported themselves — a scanned page with no selectable text, an unreadable file, no page mapped for that book. What said nothing at all was an unexpected error *after* that point (a failure while parsing or matching what had been grabbed): the workspace sat there empty while the hub looked as though the unlock had worked. Those are now reported too, telling you to paste that section by hand, with the details in the console. One gap remains: for a book with no source PDF linked at all, the class workspace still opens without explaining why nothing was grabbed.
- **A blank cell in a multi-column table pushed every later column one place left.** On grid pages where one column is empty for a row — the Core Rulebook's **FOOD** page is the clearest example — the importer couldn't see the gap, so it packed the remaining values leftward: that row's *Wealthy* dish was imported as its *Standard* dish, and *Wealthy* lost the row entirely. Nothing flagged it. Only the last column ever reported a missing row, so the wrong table looked clean on review. The importer now reads the column positions from the rows that *did* come through intact and puts the blank where it belongs; when a table has too few intact rows to work that out, the affected rows are named in a warning rather than committed quietly. **Tables imported before this fix are not corrected automatically** — if you imported a grid page that has blank cells, re-import it or spot-check those rows against the book.
- **Three-column lookup tables could import with the middle column empty.** On a layout-preserved paste of a narrow table like **Carousing Event** (Cost / Event / Bonus), two column boundaries sitting close together could both snap to the same gap in the text. The middle column came out blank and its text was swept into the last one — `30 gp |  | You win at cards   +1` instead of `30 gp | You win at cards | +1`. Column boundaries are now resolved in order, so no two columns can land on the same split point. **Partial fix:** a row whose column gap falls just outside the matcher's search window can still be cut mid-phrase (`60 gp | You make | a friend   +2`). That is a separate problem — a wide cell early in the row pushes the later columns out of reach — and it is still open, so check narrow three-column tables after importing them.
- **Spellcasting printed after the talents box is captured.** Some Western Reaches casters (e.g. the Green Knight) print their "Spellcasting…" paragraph *after* the talent table in column reading order. The parser used to glue that line into the last talent row, so the class imported as a **non-caster** with no level-up spell choices. It now recognizes the post-table feature — while still preserving talent effects that merely *look* like a feature heading ("Weapon Mastery. Choose one weapon to master."), so the whole talent table survives intact.
- **Imported spells and classes link up in either order.** Whether you import a class before or after its spells, the two now associate: a spell with no live caster-class link is re-linked as soon as its class exists (by its stored class name, or its `Spells / <Class>` folder for older imports), and the sweep runs automatically after class import and once on load. Spells already linked elsewhere — borrowed or multi-class lists — are never overwritten.
- **The "Searching Distant Lands…" spinner can no longer get stuck.** If the system's item-sheet loading throws a transient error (occasionally seen right after importing a class into the compendium), the spinner used to stay up until a refresh and block viewing anything in the compendium. The module now dismisses the orphaned spinner and bounds the close so it can't hang, logging the underlying error for diagnosis.
- **Readable dropdowns in the character builder's dark theme.** Native `<select>` menus (e.g. Fighter → Weapon Mastery) rendered white-on-white in the core dark theme and near-black-on-black in the light theme; the builder now pins its own dark color scheme and explicit option colors so the choices are legible in both.
- **Guided Weapon/Armor imports keep their combat statistics.** The Item Builder previously rebuilt name/cost/slots-only drafts at create time, so Weapons and Armor imported through the Manage tree lost damage, AC, range, type, and properties; the full parsed stat draft now rides through description matching and creation.
- **Multi-row gear pastes no longer collapse into one malformed item.** Record splitting recognizes runs of one-item-per-line rows without requiring blank lines between them; stray symbols, bare page numbers, lone material words, and prose blocks are dropped and reported instead of minting phantom items (the item literally named "+").
- **Imported plain gear no longer defaults to `treasure: true`.** Only actual treasure is flagged; Weapons/Armor never carry the field.
- **Re-importing just a class writeup no longer erases its talent table and titles.** A body-only (Stage 1) re-import used to replace the whole class document with empty roll-table fields; the attached talent table, titles, and spells-known are now carried forward from the existing class.
- **Unlocking a second class or spell starts from a clean workspace.** The Class/Spell Importer singletons kept the previous unlock's parsed results and target class, so a second unlock could attach tables to the wrong class or import a stale spell batch — each Unlock now resets the workspace before seeding.
- **Prayer-generator results read as a sentence.** Cartesian-expanded compound tables hardcoded a `" | "` separator, so prayers rolled as "Alpha, | beta will | gamma!"; the configured separator (a single space for prayers) is now honored. Prayer chat cards also report the human roll (3d6), not a per-column 1d6.
- **Table paste parsing hardened.** Wrapped-grid rows no longer silently drop cell continuations; reflowed PDF-viewer copies (single-spaced) parse via reflow boundaries; cost-indexed lookup pastes with `|` number rows in order; an ellipsis header ("Played For…") no longer fakes a matrix split; Carousing page-swap and false coverage warnings fixed.
- **Import HTML sanitation fails closed.** If Foundry's sanitizer is ever unavailable, pasted/edited description HTML is escaped rather than persisted raw.
- **Source-PDF link status is verified.** The Source PDFs manager HEAD-checks the shared default paths instead of reporting them linked unseen, and labels defaults separately from your own uploads — a clean install no longer claims dead links are live.
- **Clearing a per-monster override (and "Reset picks") did nothing.** Removing one override, or resetting all of them, silently no-op'd because saved state was recursively merged instead of replaced (`mergeObject` keeps keys absent from the patch). Both now clear as expected — including hand-picked images.
- **Reordering source priority didn't take effect until the manager was reopened.** The resolved art, "chosen" highlight, and per-source tallies now refresh immediately on reorder.
- **"Re-skin placed" now honors your multi-source picks.** The button re-skins already-placed tokens with the manager's resolved blend (Monster Manual / Paizo / Forgotten Adventures / Community, per monster) instead of the old single-source matcher — with a fuzzy fallback so renamed or homebrew actors still match.
- **Switching a placed token to flat art (Forgotten Adventures / Community) no longer shrinks it.** A leftover dynamic ring from the previous art was squeezing the new flat art into its ring subject; re-skin now turns the ring off for flat sources so the art fills the tile.

### Removed
- **`scripts/encounter/mutation-data.mjs`.** The static mutation catalogue and its `applyMutations` / `generateMutatedName` / `getConflict` helpers are deleted outright (no compatibility stub). All consumers were migrated to the imported-table runtime above.
- **Retired sealed-content architecture.** Removed the unused AES-GCM seal/unseal runtime, its development builder and procedure, and the obsolete sealing plan. Source-guided parse-and-author import was already the only active path, so this removes dead code without changing importer behavior.
- **Retired Fighter portrait duplicate.** Removed the unused `assets/classes/_retured/fighter.JPG`; the active Fighter portrait remains unchanged.

### Notes
- Verified live against Foundry VTT **14.364** and Shadowdark **4.0.6**.
- All art is still referenced from disk by path — nothing is copied or bundled. Imported-monster art draws from name-matched sources (curated id-keyed maps such as Community Tokens cover the base bestiary only).

## [0.9.5] — 2026-07-08

Two art features: a **Monster Token Art Manager** that skins the Shadowdark monster compendium with token art you already own, and **character portrait + token art** in the builder — with paths that work even for players who hold no file permissions.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Monster Token Art Manager.** A GM-only **Monster Art** button on the Actors sidebar opens a manager that re-skins the `shadowdark.monsters` compendium through Foundry's core compendium-art system — it **references locally-installed art by path and never copies or bundles any artwork**. Art sources are auto-discovered from whatever you have installed: **Monster Manual** (with its dynamic ring + per-token scale), **Pathfinder/Paizo** (`pf2e-tokens`), **Forgotten Adventures** (`dnd5e`), and **Community Tokens**. Drag to order **source priority**, or pick art per-monster; the blend applies at runtime with no world relaunch (Apply / Re-skin placed tokens / Turn off). **Semantic aliases** map Shadowdark's reflavoured monsters to the right art (Brain Eater → Mind Flayer, Stingbat → Stirge, Grimlow → Grimlock, and more), and Shadowdark-original monsters are pinned to Community art. Scriptable via `game.shadowdarkEnhancer.tokenArt`.
- **Portrait + token artwork on the Preview step.** Every build gets an **Artwork** card before *Create Character*, with four ways to set it, in ascending permission cost:
  - **Use Suggested Art** — one click applies the bundled class/ancestry portrait. No permissions, no setup.
  - **From URL…** — paste a link to any image (or a path in your world). Works for every player with **no file permission and no GM online**, because a portrait is just a stored path.
  - **Curated gallery** — pick from a GM-nominated folder. The browse runs on the GM's client, so permission-less players choose art without the file browser and without seeing the rest of your data directory. Defaults to the module's **own bundled portraits** (`assets/portraits`, plus the class/ancestry art), so it works out of the box with no other module.
  - **File browser** — the normal FilePicker, for anyone with the *Use File Browser* permission.
- **Gallery folder setting** (*Character Builder — portrait/token art folders*): a comma-separated folder list. Add your own folders (including a Tokenizer save directory) to offer more art; leave blank to hide the gallery.

### Changed
- **The Character Builder opens from the Actors sidebar**, a single entry point shown to every user. The redundant launch button on each Player sheet's header is removed (build-in-place is still reachable via `game.shadowdarkEnhancer.charBuilder.open({ actor })`).
- **shadowdark-extras integration — spells surfaced in the Medkit.** When *shadowdark-extras* is present, the enhancer registers its `world.spells` pack with SDX's Medkit on ready, so a spell already learned from a plain copy can be updated to the enhancer's automated version. Registration polls briefly for the SDX API (it initializes on its own `ready`, which may fire after ours) and is a silent no-op when SDX isn't installed.

### Notes
- Verified live against Foundry VTT **14.364** and Shadowdark **4.0.6**.
- The Monster Token Art Manager only lists sources whose art modules are installed (Monster Manual, `pf2e-tokens`, `dnd5e`, Community Tokens); it references that art by path and ships none of it, so nothing appears for a source you don't own.
- Remote (URL) portraits stay on their host site — if it goes offline, the image won't load. The gallery needs a GM online for players who lack the *Use File Browser* permission.
- The new gallery-folder default applies to fresh worlds; existing worlds keep whatever value they saved.

## [0.9.4] — 2026-07-06

Character-builder polish — table sources now "just work" with no setting, and class feature text reads cleanly — plus a rebuilt importer Manage strip.

### Changed
- **Ancestry Names/Trinkets and Background/Deity tables are auto-discovered** — the Character Builder finds every installed table that fits (ancestry Names/Trinkets that name a known ancestry; Background/Deity tables) from the world directory and all compendium packs. The **Table Sources settings menu is gone** — imported Western Reaches or homebrew tables work with zero configuration.
- **Importer Hub — Manage strip rebuilt** as an unlock/lock review tree.

### Fixed
- **Duplicate class features.** A feature that is both a Talent and its activatable Class Ability (Pit Fighter's Relentless/Flourish, Ras-Godai's Smoke Step, the Western Reaches pairs) is now listed once in the class detail instead of twice. Display-only — the built character still gets both.
- **Class feature paragraphs.** Multi-paragraph features (Spellcasting, Omen, and similar) no longer clump onto one line — paragraphs break with proper spacing, matching the book's layout.

### Notes
- Verified against Foundry VTT **14.364** and Shadowdark **4.0.6**. Removing the Table Sources setting leaves prior stored values orphaned in existing worlds (harmless; ignored).

## [0.9.3] — 2026-07-06

### Fixed
- **v13 deprecation warning on compendium creation.** `ensurePack` / `ensureMonsterPack` accessed the global `CompendiumCollection` (deprecated since v13, removed in v15). They now use `foundry.documents.collections.CompendiumCollection` with a legacy fallback — no more warning when the suite/monster packs are first created (e.g. during a bundle import on a fresh world).

## [0.9.2] — 2026-07-06

Rounds out the *Western Reaches* character-builder content, makes the whole suite portable (a full compendium export/import **and** refreshed unlock bundles), and adds merchant-shop quality-of-life on top of key character-builder fixes.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Western Reaches content, as unlockable units.** The nine WR classes (Delver, Duelist, Green Knight, Kyzian Archer, Monk of Yag-Kesh, Necromancer, Paladin, Roustabout, Wyrdling) with their talents, activatable **Class Abilities**, spell lists and title tables; the Half-Elf ancestry; the full background set; WR gear (weapons, mithral shields); and the Necromancer / Diabolical spell-mishap tables. Shipped **encrypted** — book owners unlock by pasting the matching book text; no readable rules text ships in the module.
- **Character-content unlock dashboard.** The Importer Hub reconciles a metadata manifest of the CS4–6 / *Western Reaches* character content against your world and offers a one-click **Unlock** for missing entries.
- **Portable suite bundle.** Export/import now covers every Character-Options pack (classes, talents, class abilities, spells, backgrounds, ancestries) alongside items and tables, so an entire suite moves to another world with all cross-references intact.
- **Merchant shop — collapsible category sections.** The Buy tab groups stock into Basic Gear / Weapons / Armor / Scrolls / Wands / Potions / Poisons sections that collapse in place; the open/closed state survives buys and restocks.
- **Two shipped default merchants.** *The Merchant - Base* (core Shadowdark gear) and *The Merchant - Western Reaches* (base gear + the enhancer item pack) seed automatically and self-heal as content is imported.
- **Dynamic Class Ability uses.** Abilities whose daily uses scale with level (Still the Heart) or are boosted by talents (Hawk Eye, Parry, Sun on the Water) recompute their `uses.max` automatically.

### Fixed
- **Spellcaster character creation.** The class spell picker's alignment gate now reads each spell's alignment (it was reading an unindexed field and never filtered), and selecting a spell registers again (a cache-key mismatch had made it a silent no-op) — casters can be built once more.
- **Half-Elf grants its ancestry talent** (Adaptable) — a stale cross-pack reference plus a mis-set talent-choice count had dropped it.

### Changed
- **Sealed content re-sealed** from the current suite and updated to file unlocked documents into their type-specific packs; each unit keeps its existing anchors, so the same unlock text still works. Units remain ciphertext-only.
- **Character-content dashboard** reconciled to the built suite — no more false "missing" rows.

### Notes
- Verified against Foundry VTT **14.364** and Shadowdark **4.0.6**.

## [0.9.0] — 2026-07-05

Introduces the guided Character Builder, hardens the player-facing socket paths (shop, loot, drops) against crafted payloads and duplicate processing, and moves releases to a tag-driven GitHub workflow.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Character Builder.** A guided, rulebook-styled character creator: Abilities → Ancestry → Origins (Background / Alignment / Deity) → Class → HP & Gold → Gear → Preview. Highlights: ancestry pages with book-style trait text and one-click trait picks; inline spell previews; a categorized, class-restricted gear shop with a coin budget; **talent choices made inside the builder** (Weapon Mastery, Armor Mastery, etc. — no system dialog at create); bonus creation rolls (Human Ambitious, patron boons, talent-linked tables); ancestry effects honored structurally (e.g. Dwarf Stout rolls HP with advantage and gets +2 max HP without double-counting); GM-configurable Name / Trinket / Background / Deity roll-table sources via a settings menu; and a GM hand-off when the player lacks actor-create permission — now with a clear error when no GM is online.
- **Development tooling.** `package.json`, ESLint (flat config with Foundry globals), a node test suite for the pure helpers (coins, statblock parser, session recap, party XP, forge), and GitHub Actions **CI** (lint + test on every push).
- **Tag-driven releases.** Pushing a `vX.Y.Z` tag stamps the version into `module.json`, builds `module.zip`, and publishes the GitHub release the manifest URLs point at.

### Security
- **Player socket requests are validated GM-side.** Item drops re-read the item from the source actor instead of trusting the payload (no fabricated items or inflated quantities); pickups, buys, sells, and gambles verify the requesting user owns the actor; shop prices, multipliers, and toggles come from the GM's authoritative state, never the client payload; catalog purchases are restricted to the published catalog packs; actor/effect/item names are HTML-escaped in chat cards and the crawl strip.
- **Only the active GM processes socket requests.** A second logged-in GM or an always-on relay client no longer double-creates drop tokens, purchases, or chat cards.

### Fixed
- **Money and loot races.** Shop transactions are serialized through a single queue; loot claims and canvas pickups take an in-flight lock; Session Recap writes go through a write queue — two near-simultaneous clicks can no longer double-spend, double-claim a pile, or silently drop recap increments.
- **Coin denominations are preserved.** Paying or receiving coins now does purse-aware math (spend cp → sp → gp, breaking coins only as needed) instead of collapsing the whole purse to canonical gp/sp/cp on every transaction.
- **Out-of-combat initiative sync is live from load** — a player rolling initiative before the GM ever opens the crawl strip no longer loses the roll.
- **Movement deduction fires once** (on the moving user's client) instead of on every connected client.
- **Encounter Browse cache invalidates** when NPC actors are created, updated, or deleted — no more stale bestiary list until reload.
- **Crawl bar renders once per burst** of combat updates (party-wide initiative no longer rebuilds it per combatant).
- **Roll-table select after "Create Roll Table"** in the encounter roller now shows the new table selected.
- **Character commit is atomic** — if embedding talents/gear fails, the half-created actor is rolled back instead of left behind.
- **Western Reaches table manifests** reconciled to the live table shape (status chips no longer misreport imported tables).

### Docs
- **README and API reference** document the Character Builder.

### Notes
- Verified against Foundry VTT **14.364** and Shadowdark **4.0.6**. Socket hardening is best-effort within Foundry's module-socket model (sender identity is payload-supplied); a future release may migrate the player→GM relays to the authenticated Queries API.

## [0.8.2] — 2026-06-30

Rebuilds the Magic Item Forge so forged items actually apply their bonuses, adds item & coin drops with canvas pickup, and introduces Mount & Boat actor sheets.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Item & coin drops with canvas pickup.** Drag an inventory item onto the canvas to spawn a pickup-able token; another character grabs it from a **Token HUD** button. Stackable drops prompt for a quantity and auto-stack onto a matching item on pickup (by name + type) instead of creating a duplicate. The GM can also drop items straight from the world or a compendium (no owning actor, no inventory decrement). Coins get a GM **"Drop Coins…"** button on the Loot Generator (plus a per-result button when a rolled result contains coins) — pickup **adds** to the recipient's `system.coins`. Ported from Vagabond Crawler and re-adapted to Shadowdark (physical-item whitelist, light sources excluded, drops logged to Session Recap).
- **Mount & Boat actor sub-types.** Two new Actor types — `mount` and `boat` — with dedicated sheets and shared Occupants / Inventory / Description tabs, for the *Western Reaches* mounts, warband units, boats, and siege vehicles. The Mount type reuses the Shadowdark system's own NPC data model and sheet.
- **Magic Item Forge — per-class spell folders, tier filter, and spell pop-out.** The scroll/wand spell selector now groups its spells into collapsible **per-class folders** (with count badges and persisted open/closed state), adds a **tier (level) filter** chip row that composes with the text search, and gives each spell row a **pop-out** button that opens the spell's sheet so you can read it before picking.

### Fixed
- **Forged magic items now actually work.** The old forge wrote weapon `+N` as Active Effects the Shadowdark 4.0.6 rules engine rejects, so forged weapons silently applied no bonus. The forge was rebuilt around mechanically-correct types: weapon/armor `+N` forged onto a real base item using the system's current effect keys, and scrolls/wands as proper spell references (the system owns casting, DC, expend, and break). Live-verified a `+2` weapon resolving to `+2` attack and `+2` damage through the system's own roll pipeline, and `+1` armor raising AC.
- **Pickup stacking respects Max per Slot.** Auto-stacking now tops off partial stacks up to `system.slots.per_slot` and spills overflow into new stacks (e.g. `3/3 + 2/3`) instead of producing oversized single stacks.
- **Forge tier filter no longer force-expands every class folder.** Selecting a tier narrows the rows in place and leaves each folder's open/closed state untouched; only the text search auto-expands.
- **Forge tier-chip row renders on a single row** regardless of Foundry's generic button styling.

### Removed
- **The non-functional Rest placeholder button** was removed from the crawl bar (it was a dimmed "coming later" stub that did nothing).

### Docs
- **README rewritten** for the current feature set — crawl strip/bar, random encounters, Monster Creator, importer hub, loot / forge / merchant, party XP, session recap, and mounts & boats — with corrected compatibility, a full settings table, and the public API surface. Dropped the stale v0.1.0 content.

### Notes
- Verified against Foundry VTT **14.364** and Shadowdark **4.0.6**.

## [0.8.1] — 2026-06-29

Rebuilds the Importer as a single-view tool, adds spell import, and trims the crawl bar.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Import spells from pasted text.** Paste a Shadowdark spell block (name, `Tier N, Class`, `Duration:`, `Range:`, and its description) and it becomes a real **Spell** item in your `sde-items` compendium — tier, range, and duration mapped to the system's fields, the class name resolved to your installed class (system packs first; left unlinked with a notice if it isn't found), and a damage roll picked up when the text says e.g. "deals 1d6 damage". Spells parse alongside monsters / items / tables in a mixed paste, or on their own. Edit any field in the preview before committing.

### Changed
- **The Importer is now a single view instead of tabs.** One paste box with an **"Importing:"** selector — **Auto-detect** sorts a mixed dump, or pick **Monsters / Items / Spells / Tables** to force the type (with an optional item-type override). Each preview section appears only when it has parsed content. The maintenance tools — census, duplicate-cull, relink/migrate tables, fold legacy loot, backfill, migrate-to-suite — moved into a collapsible **Manage & cleanup** strip that loads on demand.
- **Crawl bar tidied.** The out-of-combat **Reset Initiative** action moved into a right-click menu on the **Add Tokens** button; the dimmed **Lights** placeholder and the **Recap** button were removed from the bar (Session Recap itself is unchanged and still opens via `game.shadowdarkEnhancer.recap.open()`).

### Fixed
- **Importer view switching is no longer laggy.** The Tables reconcile (a full compendium scan) used to run on every tab change; it — and the per-section census — now run once on demand and are cached, so the window stays responsive.

### Removed
- **The Cursed Scroll / Western Reaches adventure-import pipeline left the importer.** The Journal and Scenes tabs (hex / numbered-location keying → journal deploy → map-scene building) and the CS1–6 / WR content-manifest dashboards were set aside to keep the importer focused on Monsters / Items / Spells / Tables. The code is preserved on a branch for a future revisit, and your already-built world content (journals, scenes, actors, items) is untouched.

### Notes
- Verified against Foundry VTT **14.364** and Shadowdark **4.0.6**.

## [0.8.0] — 2026-06-24

Adds three player-facing systems — a **Merchant Shop**, a **Party XP** award tool, and a per-session **Session Recap** — plus multi-GM correctness fixes.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Merchant Shop.** A GM-run shop (crawl bar → **Forge & Loot → Merchant Shop**, or the crawl strip's **Merchant** button) that opens for every player at once. Two inventory modes — a compendium-backed catalog (gear + magic items) or an NPC actor's own inventory. Players **buy** (coins deducted, item created) and **sell** (item removed, coins added at a configurable sell ratio) against their character's `system.coins`, with a per-transaction log exportable to Discord. Ported from Vagabond Crawler and re-adapted to Shadowdark currency (1gp = 10sp = 100cp).
- **Party XP award tool.** A standalone GM window (crawl bar → **Forge & Loot → Party XP**, or `game.shadowdarkEnhancer.partyXp.open()`) that awards XP to the whole party at once. Drag any item onto it to use its XP value — a value you've tagged on the item wins, otherwise it falls back to the loot-quality score (Poor 0 / Normal 1 / Fabulous 3 / Legendary 10) — or just type an amount. Tick **Save this XP value onto the item** to remember it on the item for next time. The full amount is granted to **each** selected character (Shadowdark RAW — treasure XP isn't split); a chat card summarizes old→new XP and flags anyone who's reached the 10-XP level-up threshold. Writes only `system.level.xp` (never auto-levels). Fires a `shadowdark-enhancer.partyXpAwarded` hook.
- **Session Recap.** A per-session tracker (crawl bar → **Recap**, or `game.shadowdarkEnhancer.recap.open()`) with a tabbed window — Overview / Combat / Loot / XP / History — and a **Copy for Discord** markdown export. Tracking is tied to the crawl: starting a crawl offers to begin/continue a session, ending it offers to save/pause/discard (saved sessions go to History). It captures, with no extra clicks: **loot** claims per player, **XP** awards (from the Party XP tool), **combat** encounters (rounds, enemy rosters, defeated, participants), **per-PC roll stats** (hit-rate, nat 20/1, avg d20, check pass-rate — read from Shadowdark's structured roll data), **damage & kills** (via the Damage Log module), **merchant** sales/purchases, and random-**encounter checks**. In multi-GM worlds only the active GM records (no double-counting).

### Fixed
- **Loot claims no longer double-process in multi-GM worlds.** A player claiming an item or coins from a loot card is now handled only by the active GM. Previously every connected GM ran the claim, so a world with two GMs (e.g. a human GM plus an always-on bridge/relay client) created the claimed item — and added the coins — twice on the character.

### Notes
- Verified against Foundry VTT **14.364** and Shadowdark **4.0.6**.

## [0.7.0] — 2026-06-20

Adds **Western Reaches (Player's Guide)** coverage to the importer catalog, plus reconcile fixes.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Western Reaches (Player's Guide) catalog.** All six importer tabs now cover the *Player's Guide to the Western Reaches*: its spells, gear / weapons / armor / poisons / boats / siege, mounts & warband units, lore / deity / patron / gameplay journal sections, the 9 new classes + Half-Elf ancestry, and its random tables (ancestry names & trinkets, backgrounds, secrets, faction generator, spell mishaps, carousing, and the per-class talent tables). Each row reconciles against your world into **in-system / imported / missing** like the rest of the catalog. New `pgwr` source id with its own "Western Reaches" source-filter chip.

### Fixed
- **Western Reaches tables now appear in the Tables tab.** Catalog rows use the reserved `pgwr` source id, so the "Western Reaches" filter chip resolves them (it previously counted 0 because the rows were tagged with an unrecognized source).
- **Items tab spell reconcile.** The Items reconcile now also indexes the system spells compendium, so spell entries (the Western Reaches and Cursed Scroll spell lists) that ship in the base system no longer read "missing".
- **Journal catalog matches page names.** Grouped lore entries (e.g. a single "Gods" entry with a page per deity) now reconcile their per-page manifest rows, not just the entry name.
- **Class talent-table names** aligned to the system's `Class Talents: X` convention so they resolve in the class sheet's talent-table picker and reconcile in the Tables catalog.

### Notes
- Catalog manifests ship **metadata only** — names + approximate pages, no statblocks, spell/item text, table rows, or map images (same copyright stance as the existing catalog). The actual Western Reaches documents are built into your own world from your copy of the book; they are **not** distributed with the module.
- Verified against Foundry VTT **14.364** and Shadowdark **4.0.6**.

## [0.6.0] — 2026-06-18

Bundles the previously-unreleased v0.5 (importer hub completion) and v0.6 (catalog-driven dashboards) work.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Six-tab importer hub.** The hub now carries a management dashboard for every document type — **Import / Tables / Monsters / Items / Journal / Scenes** — replacing the earlier Import + Tables + Monsters layout. Journal and Scenes tabs show per-crawl deploy/backup and pin-resolution status above their catalogs.
- **Catalog-driven dashboards (Monsters / Items / Journal / Scenes).** Each tab now works like the Tables tab: a content-free DRAFT manifest of what each Cursed Scroll contains is reconciled against your world (system compendia + the managed suite) into **in-system / imported / missing**, shown as collapsible source→category groups with status-filter chips. Missing rows carry an **Import** button that seeds the Import-tab paste box. Loose name matching lets a DRAFT name still resolve to a differently-dressed world document.
- **Global source filter.** A source-facet filter below the tabs scopes every dashboard at once (Core / CS1–CS6 / Western Reaches).
- **Double-click a catalog row to open its document.** On the Monsters / Items / Journal / Scenes tabs, double-clicking (or pressing Enter on) any in-system or imported row opens that actor / item / journal / scene sheet — the same affordance the Tables tab already had.
- **Per-item Items catalog.** The Items catalog now enumerates the individual contents of each Cursed Scroll's item sets — poisons (CS2), new weapons (CS4), new gear (CS5), and the druid/sorcerer/mage spell lists (CS4–CS6) — as individual rows instead of single aggregate "Item Set" entries, so each shows its own in-system / imported / missing status.

### Fixed
- **Journal prose enrichment over-linking.** The "Re-link journal pages" sweep now scopes prose auto-linking to the system + managed-suite packs with a homograph stoplist, so it no longer links incidental words (e.g. "bears") to unrelated compendium items.

### Notes
- Catalog manifests ship **metadata only** (names + approximate pages) — no statblocks, item text, or map images, the same copyright stance as the table manifest. They remain a DRAFT and are flagged as such in the UI.
- Verified against Foundry VTT **14.364** and Shadowdark **4.0.6**.

## [0.4.0] — 2026-06-17

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Cursed Scroll adventure import.** Paste a hexcrawl key and the importer recognizes per-hex entries (clustered statblock/lore anchors), builds editable drafts, and commits them as a "Hexcrawl" journal entry in the managed suite — with real page-UUID `@UUID` cross-links between hexes (out-of-set references stay plain text).
- **Scene builder & map pins.** A GM uploads an adventure map and the module deploys a calibrated gridless Scene (Level-document background) with Note pins bound to the imported journal pages, using a two-click calibration against the map's own hex lattice. Multi-row maps split into linked North/South scenes.
- **Numbered location maps & cross-linking.** City and keyed-location maps support numbered location pins with a journal-page cross-link sweep that mirrors the table re-link pass (idempotent, link-preserving), plus a bundle round-trip proof for the new content.

### Fixed
- Keyed location cards render with the correct layout in the importer dashboard.
- Dashboard previews are scrollable.

### Chores
- Enforce LF line endings via `.gitattributes` to prevent CRLF working-tree churn from non-Unix editors/sync tools.

## [0.3.0] — 2026-06-11

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Managed compendium suite.** The module now owns one world compendium per imported document type (Actors / Items / Roll Tables / Journals / Scenes) under a "Shadowdark Enhancer" sidebar folder, organized by source (CS1–CS6, Custom). ALL imported content lives in the suite and is rolled/read directly from the packs — nothing materializes into the world, keeping player load times lean. One-click migrations move pre-existing imported actors and tables into the suite (originals preserved in `_Backup (pre-suite)` folders — never deleted).
- **Importer hub.** The crawl-bar "Roll Tables" button is now **Importer**: a three-tab hub (Import / Tables / Monsters). The Import tab is a universal paste box — Ctrl+A an entire PDF, paste once, and a deterministic segmenter routes statblocks to a Monsters grid, dice tables to a Tables preview, and item entries to an Items grid, with an always-visible Skipped list (nothing silently dropped). Per-section commits or one Import-all.
- **Bulk items importer.** Magic items (recognized by Benefit/Bonus/Curse/Personality riders) and gear lines (recognized by cost patterns) parse into editable drafts and commit to the items compendium with conflict handling. Imported items resolve in loot/treasure linking the same way imported monsters resolve in encounters (system compendium wins on name clash).
- **Monsters dashboard.** Per-source census of imported monsters vs. what your imported tables reference, gap lists with one-click "seed the paste box" shortcuts, and a guided duplicate-cull workflow (confirm-gated, pack copies only).
- **Tables dashboard absorbed into the hub** with source filter chips (Core / CS1–CS6 / Western Reaches) and per-row import seeding.
- **"Re-link pack tables" maintenance action.** Re-links every compendium table to your imported monsters and items — tables imported before newer content pick up the new links. Idempotent and link-preserving.
- **"Fold legacy Loot pack into Items" maintenance action.** Copies the legacy Loot pack's items into the managed items compendium (originals stay; the legacy pack is locked as a backup).

### Changed
- **Loot fabrication and the loot catalog now persist to the managed items compendium** instead of the legacy world "Loot" pack.
- **Uniform encounter-table categorization.** All monster-encounter tables across CS1–CS6 are now categorized as Random Encounter Tables; rumors, zone pickers, weather, and keyed-adventure tables stay under Hexcrawl/Adventure.

### Fixed
- Treasure-table re-linking no longer rewrites content-identical tables (row-order churn eliminated; re-runs are exact no-ops).
- Compendium ownership is applied correctly on v14 (players can observe imported monsters; GM-only packs stay GM-only).
- ALL-CAPS magic-item blocks pasted alongside statblocks are no longer mistaken for monster lore and skipped.
- Gear names imported from cost lines no longer retain their price text ("Probe Rope, 5 gp, 1 slot" imports as "Probe Rope").

## [0.2.3] — 2026-06-10

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Bulk Monster Importer.** Paste a raw statblock dump (even a full-PDF Ctrl+A copy) into the new importer: a deterministic local parser turns it into per-monster editable drafts (low-confidence fields flagged), a preview/edit grid lets the GM correct anything, and a visible "skipped blocks" list shows everything the parser left out — nothing is silently dropped. Creating files the NPCs into a managed world compendium with per-name conflict handling.
- **Imported monsters auto-link in encounter tables.** `MonsterLinker` now indexes the imported world pack alongside the system bestiary (Core wins on name clash), so Cursed Scroll / Western Reaches encounter tables resolve `@UUID` links to your imported monsters automatically.
- **In-place backfill for previously imported monsters.** A new "Backfill existing…" action on the importer (plus a headless `game.shadowdarkEnhancer.monsters.backfill()` API) upgrades already-imported NPC actors to full fidelity — Title-Cased attack names, system-default icons, real functional Spell items, auto-resolved art, and the complete stat-block Description — without re-importing and without touching user edits. Dry-run preview first, idempotent on re-run, never deletes a pack.

### Changed
- **Imported/created NPCs now match base-system fidelity.** Attack item names are Title-Cased, items get the system-default icons, spellcasters get working Spell items, art auto-resolves where available, and the full stat block lands in the actor Description.
- **UI polish batch (audit P1+P2).** Accessibility (focus visibility, form labels, icon-button names), WCAG contrast fixes, gold-palette unification, more legible HP bars, parchment texture on GM windows/cards, light-theme coverage, and emoji→Font Awesome icon migration in chat templates.

### Fixed
- **NPC sheet crash on plain-text item descriptions.** Every renderable NPC item description (Feature, Special Attack, Spell — including spells matched from third-party packs) is now stored as HTML, fixing the `unrecognized expression` crash when opening affected sheets.
- **Statblock parser hardening** for real-world PDF dumps: wrapped stat lines, page numbers, lore blocks, and section headers no longer corrupt adjacent monsters.

## [0.2.2] — 2026-06-08

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Roll Tables hub: catalog extended through Cursed Scroll #1–#6.** The shipped table manifest grows from 162 (Core only) to **268** canonical tables — adding Cursed Scroll #1 (18), #2 (32), #3 (14), #4 (20), #5 (11), and #6 (11). The hub's source chips now populate `CS1`–`CS6` with their counts, and every CS table shows its status (in-system / imported / missing) and page · die · source like the Core entries.

### Changed
- **Every matrix table now carries real column names.** Multi-column tables (encounter zones, NPC names, pit-fight grids, district encounters, etc.) ship their actual column labels instead of placeholder `Roll 1..N` — including correctly-split multi-word columns such as `Wealthy District` / `Working District` / `Poor District` and `% Modifier`. So a one-paste import of a CS encounter matrix splits into the right per-column tables (e.g. `Encounter Zone → Sea / River / Mountain / Forest`).
- **Table Registry classifier seed updated for Cursed Scroll #3–#6**, so `tables.organize()` files the new CS tables into the correct category folders.

## [0.2.1] — 2026-06-07

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Roll Tables hub: Import moved in as a second tab.** The hub is now a two-tab window — **Dashboard** + **Import**. The paste-parse-preview-create importer (and its matrix/grid splitting, loot-row linking, and manifest seeding) moved out of the Encounter Roller into the hub; a Dashboard row's **Import** button opens the Import tab pre-seeded, in-window. The Encounter Roller drops back to four tabs and the old cross-window bridge is retired.
- **Roll Tables hub: search box.** A search field filters the dashboard by name, source, category, sub-category, and page. It composes with the status and source chips and hides non-matching rows (and now-empty sub-categories/categories).
- **Roll Tables hub: collapsible sub-categories.** Each sub-category is now its own `<details>` with a caret and a count, so it can be folded independently — matching the category sections.
- **Roll Tables hub: source in the row meta line.** Each row now reads `p270 · d100 · Core` (a short per-source label: `core`→Core, `cs1`–`cs6`→CS1–CS6, the Western Reaches guides→PG WR / GM WR).
- **Roll Tables hub: live auto-refresh.** The dashboard re-renders automatically whenever the world's roll tables change. Verified via MCP that adding/editing/deleting a row fires only the `*TableResult` hooks (not `updateRollTable`), so the hub subscribes to all six table/result hooks, coalesced through one debounced render — the `N/expected rows` verify chips now stay live.
- **Automatic enrichment on import.** Importing an encounter or treasure table now links it to the compendium automatically (encounter → monster `@UUID` links + inline-roll counts; treasure → real items) — folded into `TableImporter.createTable`, so the hub importer, the plain importer, and Loot Setup all enrich without a manual step. The Treasure 0-3 tier table auto-links the moment it's bound.
- **Loot card: player-claimable coins.** The coin pile gets a **Claim** button — the first player to click it has the gp/sp/cp added to their character. It shares the assignment lock with the GM **Assign** dropdown (which is kept), so coins still go to exactly one actor, first-come.
- **Loot Setup: "Use Shadowdark's Treasure 0-3".** A one-click button on the 0-3 slot copies the Shadowdark system compendium's built-in `Treasure 0-3` into the world (filed under Imported Tables/Loot), enhances it, and binds it as the tier 0-3 loot table. Re-running reuses the existing import instead of duplicating.

### Changed
- **Roll Tables hub: manual Link buttons removed.** With enrichment now automatic on import, the per-row **Link** button and the bulk **Link encounters / Link treasure** buttons are gone.
- **Roll Tables hub: "Refresh" relabeled "Re-check compendiums".** In-world table edits now update the dashboard automatically, so the manual button's remaining job is re-scanning the system compendium / forcing a full re-check; its label and tooltip say so.
- **`LootCatalog.linkTableItems` is now non-destructive.** Rows already linked to a document are preserved verbatim instead of being re-resolved by name — confirmed via MCP that re-resolving would otherwise drop links the item index doesn't cover (e.g. the system Treasure 0-3's `shadowdark.magic-items` rows). This also makes the auto-enrich-on-import path idempotent.

### Fixed
- **Roll Tables hub search no longer scrambles typed text.** Typing "Treasure" could come out as "urereasT" — the window re-rendered on every keystroke, rebuilding the input and resetting the caret. Search is now a pure client-side row filter with no re-render, so the input keeps focus and the caret stays put.

## [0.2.0] — 2026-06-06

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Random Encounter system — Phase 1 Slices 1a + 1b.** New `Encounter` button on the Crawl Bar (replaces the disabled placeholder); the old `shadowdark-crawl-helper` module is no longer needed.
  - **Left-click** opens the Encounter Roller window (4-tab ApplicationV2 — Roll Tables tab functional in 1b; Build Table / Browse NPCs / Monster Creator render as labeled stubs so the UI shape is locked from day one).
  - **Right-click** opens a custom context menu with the Encounter Check, an adjustable d6 threshold (1–5 in 6), and the current active-table label with a clear button.
  - **Dragging a `RollTable`** onto the button sets it as the active encounter table.
  - The check itself rolls a real `Roll("1d6")` and posts a HIT/MISS chat card via `Roll#toMessage` so Dice So Nice fires and the roll is persisted. On HIT, the game pauses (configurable), the roller auto-opens, and the active table auto-rolls.
  - Result card shows monster + count, plus three per-Shadowdark-RAW facets: **Distance** (1d6 → Close/Near/Far), **Activity** (2d6 → Hunting/Eating/Building·nesting/Socializing·playing/Guarding/Sleeping), and **Reaction** (2d6 + CHA → Hostile/Suspicious/Neutral/Curious/Friendly). Each facet has its own re-roll button. A CHA-modifier stepper (clamped ±5) recalculates the Reaction band without re-rolling.
  - **Post** posts the full card to chat; **Place** drops N tokens of the rolled monster on canvas (snapped to grid, offset in a row to avoid stacking, ESC cancels).
  - Window position persists per-user across sessions.
  - **Table preview** — selecting a table shows its contents inline (roll range, monster name, appearing formula) so you can see what's in the table before rolling, not after.
  - **Per-row Post + Place buttons in the preview** — pick a specific entry from the table without rolling. Click 📋 to post that entry to chat (with Distance / Activity / Reaction facets rolled like a normal encounter), or 🎯 to skip to token placement. Useful for "I want a Beastman here, not a random roll." Flavor rows get Post only (nothing to place).
  - **Flavor entries supported in result + preview.** Roll tables often mix monster entries with pure flavor lines (e.g. "A dry gust of wind extinguishes all torches and lamps."). The preview now shows flavor rows italicized with a 📜 prefix and wraps long text; rolling a flavor row produces a clean text-only result card (no Distance/Activity/Reaction, no Place button, just Post-to-chat). Previously a flavor roll showed "Table draw produced no monster" as if it were an error.
  - 10 new world settings: `encounterThreshold`, `encounterTableUuid`, `encounterRollGMOnly`, `pauseOnEncounter`, `autoRollActiveTable`, `encounterSources`, and others for customizing encounter behavior.
  - **Browse NPCs tab — Slice 1d.** Filter and explore Shadowdark NPC sources (world actors, current scene, `shadowdark.bestiary`, and any installed Actor compendium packs). Source-toggle pills at top let you pick which packs feed the list. Search by name, filter by alignment (L/N/C) and level range, sort by any column. NPC rows are draggable with the standard Foundry Actor payload — drag onto the canvas to drop a token, or (when Slice 1c lands) into a Build Table slot.
  - **Browse NPCs v2 — sidebar layout + integration with Build Table.** Repositioned filters into a left sidebar (matches Vagabond's layout density). Added filters for **Movement** type (close/near/etc.), **Dark-Adapted**, **Spellcaster**, and **Abilities** (text-search NPC Feature names — e.g. type "petrify" to find every NPC with a Petrify feature). New **Attack column** shows the per-round attack count plus icons for melee/ranged/spellcaster/dark-adapted. New **`+` button** per row adds that NPC to the next empty Build Table slot and jumps to the Build tab. Compendium NPCs are now deep-loaded on first source-activation (cached for the session) so feature/attack data is available for filtering and display. Window widened to 920px to fit the new sidebar without crushing the results table.
  - **Monster Creator tab — Slice 1e-v.** Added **Bestiary Loader** popover with real-time search. GMs can now load any NPC from world or compendium sources directly into the creator. The loader uses smart art resolution (handling community token mappings) and maps existing item data (Attacks, Specials, Features) into editable creator cards. This allows for rapid monster variants by loading a base creature, tweaking its stats/actions, and saving it as a new world actor.
  - **Monster Creator tab — Slice 1e-iv.** Added **Features** section with a Quick-Pick catalog of 14 common monster features (Magic Resistance, Pack Tactics, Regenerate, Undead, etc.). GM can author multiple "NPC Feature" items per monster, either from the catalog or as custom entries. Features are automatically created as embedded documents when saving. Refined the Quick Add UI with micro-labels and better tooltips. Improved the Save logic with more robust Shadowdark schema mapping for all item types.
  - **Monster Creator tab — Slice 1e-iii.** Added **Actions** section with a Quick-Pick catalog of common monster attacks (Fist, Bite, Claw, etc.) and special actions (Breath Weapon, Poison, etc.). GM can now author multiple "NPC Attack" items (specifying count, bonus, damage, and range) and "NPC Special Attack" items per monster. These items are automatically created as embedded documents when the NPC is saved to the world.
  - **Monster Creator tab — Slice 1e-ii.** Added **Stats** (HP, AC, Ability modifiers, Dark-Adapted), **Movement** (Type, Note), and **Spellcasting** (Ability, Atk Bonus) sections. The Save action now maps these fields to the created world NPC actor's system data. Section collapse state and text-input cursor focus continue to be preserved across renders.
  - **Monster Creator tab — Slice 1e-i.** Author a Shadowdark NPC from scratch via the new fourth tab in the Encounter Roller. Sub-slice 1e-i ships the shell + Identity + Description sections and a working Save (writes a new world Actor with name, alignment, level, portrait, token image, and description). Section collapse state is preserved across renders. Subsequent sub-slices will add Stats, Movement, Spellcasting, Actions, Features, and a Bestiary loader.
  - **Build Table tab — Slice 1c.** Author your own encounter tables in the Encounter Roller. Pick a die (d4, d6, d8, d10, d12, or 2d6), name the table, then drag NPCs from Browse / sidebar / compendium onto numbered slots — or click an empty slot and type freeform flavor text (e.g. "A dry gust extinguishes torches"). Each slot has editable min/max range inputs so 2d6 (and other multi-dice) tables can group outcomes into bands. Per-slot Post / Place icons let you use a specific entry without saving the table; the per-slot Clear ✕ button blanks one slot, and the Remove button deletes the slot entirely. "+ Slot" appends a new slot at the next free face. Save as Roll Table writes a world `RollTable` with one `TableResult` per non-empty slot (appearing formula stored on `flags["shadowdark-enhancer"].appearing`); the save does NOT change the active encounter table — that stays under your control. Inline warnings flag gaps and overlaps in your slot ranges; errors block save.
- **Init result badge on cards** — once a combatant has an initiative value (combat or out-of-combat), the dice button position is replaced by a small gold-bordered badge showing the rolled number. So you can see at a glance who's rolled and what they got.
- **Thrown weapons appear as dual entries in the action menu.** Weapons with the `thrown` property (Spear, Dagger, etc.) now show up twice in the Weapons tab — once as their native melee variant and once as a `(thrown)` ranged variant. Clicking the thrown variant passes `attack: { type: "ranged" }` to `actor.system.rollAttack`, so the system's roll generator uses the ranged ability mod (DEX) and the weapon's thrown range. Mirrors the character sheet's RANGED ATTACKS section, which already lists thrown weapons alongside true ranged weapons.
- **Melee vs ranged at-a-glance icons on weapon entries.** Each weapon row in the action menu now shows a small color-coded prefix icon — warm-red crossed swords (`fa-swords`) for melee, cool-blue crosshairs (`fa-crosshairs`) for ranged — so you can tell attack mode without reading the damage label or the `(thrown)` suffix. Applies to both PC weapons and any other weapon-kind entries.
- **NPC attack count prefix (×N) for multi-attack monsters.** Shadowdark NPC stat blocks list attacks like "2 fist +4 (1d6)" or "4 tendril +4" to indicate attacks-per-round. The action menu now reads `system.attack.num` and prefixes entries with `×N` when greater than 1 (`×2 Fist`, `×4 Tendril`), so the GM sees the per-round count at a glance. Clicking a multi-count entry rolls N attacks back-to-back — one chat card per swing.
- **NPC attack description shows range, modifier, and special** in the stat-block format. Each NPC Attack entry's right-side label is now `(Range) +Bonus Damage [+ special]` — e.g. `(Close) +4 1d6` for a Fist, `(Far) +4 2d6` for a thrown Rock, `(Close) +0 1 + disease` for a Giant Rat bite. Reads the same way as the monster manual entry, so a GM doesn't have to remember which fields the menu was showing.
- **PC weapon entries now show the to-hit modifier** in the same stat-block format — e.g. `(Close) +3 1d8` for a longsword, `(Near) +1 1d6` for a thrown dagger. The bonus is sourced from the system's own `actor.system.getAttacks()`, so it reflects ability mod, magic AE bonuses (e.g. a +1 longsword), talents, and any other Active Effects — same value that lands on the actual attack roll. As a side effect, thrown-weapon dual entries (melee + ranged) are now produced directly by the system rather than hand-rolled, so they stay correct if the system updates its rules.
- **Import Tables tab: paste book/zine text into a Roll Table.** A new Import Tables tab in the Encounter Roller turns text copied from a Shadowdark book or zine into a real `RollTable`. Paste into the textarea and click Parse: the parser (`table-importer.mjs`) splits the paste into blocks on blank lines, reads leading die tokens of the form `N` or `N-M` (hyphen, en-dash, or em-dash; zero-padding allowed), and folds non-token continuation lines into the previous row so wrapped result text reassembles. It infers the formula from a `dN` header line when present, otherwise from the highest range value, and falls back to numbering each line `1..n` when a block has no range tokens at all. Each parsed table renders as an editable preview grid where the GM can fix the name, formula, replacement toggle, individual row ranges and result text, add rows, and delete rows before anything is written. Parse also surfaces non-blocking warnings for range gaps, overlapping rows, and rows that reach past the formula's die size.
- **GM-gated table creation with rename/replace conflict handling.** Create writes one reviewed preview table to the world; Create all iterates every parsed table. Creation is gated to the GM (`game.user.isGM`) and warns non-GMs rather than failing silently. When a world table of the same name already exists, a three-button DialogV2 offers Create as Copy (the default, which suffixes a unique ` (N)` name), Replace Existing (deletes the old table first), or Cancel; dismissing the dialog is treated as Cancel. Tables are created with `displayRoll: false` so Dice So Nice can animate roll-table draws (which it requires, alongside core "Animate Roll Table Roll" being off). Successfully created tables drop out of the preview list, and Create all reports how many of the batch were written.
- **Category classifier files imported tables into Imported Tables/<type> folders.** Imported tables are auto-sorted into a folder tree under a top-level `Imported Tables` folder. A pure, priority-ordered keyword classifier (`table-categories.mjs`) guesses each table's category from its name across a Shadowdark-grounded taxonomy — Something Happens!, Random Encounter, Character Names, NPCs, Monsters, Traps, Hazards, Rumors, Carousing, Adventures, Talents, Background, Titles, Loot, and an Other fallback — with ordering rules so that, for example, "NPC Names" lands under Character Names while a table literally named "NPCs" lands under NPCs. The preview head exposes the guess as a type dropdown the GM can override, plus a Custom option that reveals a free-form folder-name field. On create, the resolved category label becomes the destination subfolder and is stamped onto the table as a `shadowdark-enhancer.tableType` flag.
- **Multi-column matrix tables split into one table per column.** A `dN Col Col Col` header whose data rows are grid-like is detected as a matrix and split into one preview table per column rather than one table with a multi-word name. The detector (`looksLikeMatrix`) only treats a block as a matrix when at least half its data rows have a cell-token count equal to the column count, so a prose table such as "d6 Probe Encounters" with sentence rows stays a single-die table instead of being shredded into columns. Matrix-derived tables are flagged best-effort in the preview ("Best-effort column split — check the cells") because multi-word cells can't always be cleanly separated; surplus tokens fold into the last column for the GM to verify.
- **Auto-link loot rows to compendium items with a link badge and unlink.** When a parsed table's category is Loot, each row's result text is matched against an index of installed compendium items (`loot-linker.mjs`, restricted to Weapon/Armor/Potion/Basic types, deduped longest-name-first and session-cached). A confident whole-word match — names of four or more characters, tolerant of a trailing plural "s" — links the row to that item. Linked rows show a chain-link badge with the item name in the preview and an unlink button to drop the link. On create, the matched phrase in the result text is rewritten to a clickable `@UUID[...]{...}` enrichment so the row draws as a real item link in chat; unlinking a row, or editing the text so the matched phrase is gone, leaves the row as plain text. Re-categorizing a table to Loot after Parse does not retro-link — Parse must be re-run.
- **Table Registry: auto-sort imported RollTables into 12 numbered category folders.** Adds a `TableRegistry` (scripts/encounter/table-registry.mjs) that reads every RollTable in the world, parses each name into `{source, page, displayName, subCategory}` — recognizing Core PDF, Cursed Scroll, and Lost Citadel naming conventions plus the source folder it sits in — and assigns it to one of twelve Codex groups (classes, creation, magic, downtime, encounters, hazards, npcs, adventure, settlements, monsters, treasure, misc). Classification is two-tier: a curated 246-entry seed map keyed on lowercased `displayName` is consulted first, falling back to an ordered keyword classifier (`classifyByKeyword`) that resolves overlaps like "Settlement: Slums" vs "Slums Encounters" by checking structural-generator keywords before encounter keywords. Calling `game.shadowdarkEnhancer.tables.organize()` files tables from the known source folders (Shadowdark Core PDF Tables, Cursed Scroll PDF Tables, Loot) into numbered folders like "05 Encounters, Rumors, Weather & Event Prompts" — numbered so the sidebar sorts in group order — and is idempotent: it skips tables already moved out of a source folder, only creates folders for groups that actually have moves, and supports `{ dryRun: true }` to return a plan summary (with per-group counts and seed-vs-classifier tallies) without writing. Query helpers `all()`, `byGroup(id)`, `encounterTables()`, `groups()` (group ids, labels, and counts), and `lootTables()` are exposed under `game.shadowdarkEnhancer.tables`, all backed by a build cache that auto-invalidates on `createRollTable`, `deleteRollTable`, and `updateRollTable`.
- **Right-click Mark / Unmark as Loot Table on RollTables.** Adds a RollTable directory context-menu toggle (scripts/encounter/loot-table-tag.mjs) so a GM can flag any table as loot via right-click. "Mark as Loot Table" sets `flags.shadowdark-enhancer.isLootTable` and "Unmark as Loot Table" clears it, with the two entries shown mutually exclusively based on the target row's current state and gated to GMs. The Loot Generator picker now sources its options from tables that are either marked this way OR were filed as `tableType:"loot"` by the Roll Table Importer, so Importer-tagged tables appear automatically; when no table is marked yet the picker falls back to listing all tables and flags `noneMarked` to drive a curation hint, so the window is never empty. Marking or unmarking re-renders the Loot Generator window if it is open, and `organize()` additionally auto-marks the known hoard tables (Treasure 0-3 through 10+, Diabolical Treasure, Sea Wolf Plunder) as loot so they surface in the picker without manual tagging.
- **Loot generation engine — roll a treasure tier into a claimable hoard card.** A new `lootTierTables` world setting maps each of the four Shadowdark treasure bands (levels 0-3, 4-6, 7-9, 10+, defined as metadata-only records in `treasure-data.mjs`) to a GM-supplied `RollTable` uuid, and `LootGenerator.tierForLevel` / `tableForLevel` resolve a character level to the right band and its bound table. `generate(level, {rolls, tableUuid})` draws that table the requested number of times via `table.draw({displayChat:false})` and classifies each drawn `TableResult` (read from `_source.documentUuid` / `_source.name` to dodge v13 deprecation getters that throw on text rows): a linked-document result resolves to a compendium item, coin text aggregates into a `{gp,sp,cp}` total, and everything else becomes a flavor note. The resulting batch is posted as a claimable loot chat card through the `generateHoard` API, which warns and bails when no table is mapped for the rolled tier. The window can also roll a hand-picked table at its real tier via `tierForTable` (its `lootTierTables` binding, else inferred from the table name) and `levelForTier`, instead of defaulting to level 0.
- **Priced text rows resolve into real items instead of dead flavor text.** A drawn text row like "Fragment of a sapphire (30 gp)" used to fall through to an unclaimable note; now the roll path runs a link-or-fabricate chain. For each text row the generator first tries `LootLinker.findLink` against an index of existing Weapon, Armor, Potion, and Basic items across installed packs (which includes the `world.loot` catalog), and on a hit links the real document; otherwise, if the row carries a parseable price (or names a deferred/magic type), it calls `fabricateTreasureItem` to build a real Basic treasure Item from the stripped name and parsed value, picking a category-appropriate Foundry core icon (gem, jewelry, scroll, wand, potion, weapon, ring, vessel, book, and so on) via `pickTreasureIcon`. Delivery resolves either a linked `uuid` or a stored `fabricate` spec through `_resolveItemData` when an item is claimed, given, or deposited, and stamps the rolled gp onto the created item's `system.cost` whenever the rolled value exceeds the linked document's own gp cost — so a claimed item is never worth less than what the card showed. The companion `linkTables` API rewrites a GM loot table's rows into draggable DOCUMENT results in place, preserving each row's range and weight while keeping coin entries as text.
- **gp value and XP-tier scoring with adjustable thresholds.** Each generated item is scored for gold value and an XP tier through the pure helpers in `loot-value.mjs`: `itemValueGp` reads a document's `system.cost`, `parseValueGp` falls back to the price in the row text, `bonusOf` reads a magic `+N`, and `isMagicItem` flags magic by type or a tight name regex. `scoreItem` then maps the result onto Shadowdark's quality tiers — Poor (0 XP), Normal (1), Fabulous (3), Legendary (10) — where magic items land at Fabulous or, at `+3` and above, Legendary, and mundane items cross from Poor to Normal to Fabulous at two `world`-scoped thresholds, `xpThresholdNormal` (default 10 gp) and `xpThresholdFabulous` (default 150 gp). The batch carries a per-item value and tier plus a rolled-up `totalGp` / `totalXp` (coins included), the loot card shows a per-row gp tag and a "Hoard: N gp · N XP" footer, and posting the card fires a `shadowdark-enhancer.lootScored` hook with the totals, items, and source for other modules to consume.
- **Unique Feature attachment on rolled valuables.** Non-magic valuables can pick up a cosmetic Unique Feature when generated — both catalog items drawn from the `world.loot` pack and treasure Items fabricated from a priced row. The generator finds a feature table from the `uniqueFeatureTableUuid` setting (or any world table whose name matches "unique feature"), and for each qualifying item rolls `1d100` against the `uniqueFeatureChance` setting (default 100%); on success it draws one feature string from that table. The feature is shown on the loot card next to the item name and is appended to the item's description as an italic "Unique feature: …" line when the item is claimed, given, or deposited, so the flavor travels onto the real Item the player ends up holding.
- **Auto-drop hoard cards for defeated NPCs on combat end.** A new `deleteCombat` hook (gated to the GM and the `lootDropEnabled` setting, on by default) scans the ending combat for defeated NPCs — flagged defeated or at zero HP — and rolls loot for each. The table used is the NPC's own `lootTable` flag if set, otherwise the tier table for the NPC's level, and the drop is gated by the NPC's `lootDropChance` flag (default 50%) against a `1d100` roll. Each successful drop generates a one-roll batch tagged with the NPC's name as its source and posts it as its own claimable hoard card.
- **Loot delivery chat card.** A generated loot batch posts as a single shared chat card listing each rolled item plus a coin pile. Players claim items with a `Claim` button: the claim is first-claim-wins and routed through the module's raw socket to the GM as the single authoritative writer, which marks the item's flag claimed first (optimistic lock) before creating the real Item on the claiming character (`game.user.character`, or the first owned `Player` actor). Coins are GM-assigned — a dropdown of `Player` actors plus an `Assign` button adds the gp/sp/cp directly to the chosen actor's `system.coins`. Card state (tier, coins, per-item `claimedBy`/`claimedByName`, `coinsAssigned`) lives in the message's `shadowdark-enhancer` flags, so every client renders the same card and re-renders on each claim. Posting the card also fires the `shadowdark-enhancer.lootScored` hook with the hoard's gp and XP totals.
- **GM Give-to-Player control on the delivery card.** Alongside each unclaimed item the GM sees a `Give` button that hands the item to any player character without waiting for a claim. It opens a DialogV2 recipient picker listing `Player` actors that have a player owner, then marks the item claimed (under a `gm:<actorId>` sentinel) and creates the Item on the selected actor. The control is GM-only — non-GM clients have the `.sde-loot-gm` elements stripped at render time.
- **Loot Generator window.** The crawl bar's `Forge & Loot` button (a disabled placeholder before) now opens a Forge & Loot menu whose `Loot Generator` entry launches the Loot Generator window — an ApplicationV2 singleton also reachable via `game.shadowdarkEnhancer.loot.open()`. The window offers a table picker, a `Roll Loot` button that appends the result to a newest-first roll history, and a `Roll for Selected Token` button that whispers a claimable delivery card privately to the controlled token's owners plus all GMs. Each history entry shows its items, coins, and notes, and carries its own actions: `Post to Chat` (posts the batch as a shared delivery card tagged with the table name) and `Give` (deposits the batch's items and coins straight onto a chosen recipient with no card). A `Clear History` button empties the list.
- **Loot Generator table picker filtered to loot-marked tables.** The window's table dropdown is scoped to RollTables marked as loot (including any auto-tagged `loot` by the Roll Table Importer) rather than every table in the world. When no tables are marked yet it falls back to listing all tables and shows a hint to right-click a table in the sidebar and choose Mark as Loot Table to narrow the list; when the world has no RollTables at all it shows a note to load a loot table from a PDF or build one via the Roll Table Importer. Rolling the selected table labels it at its real loot tier — the picked table's UUID is resolved to its tier (via its tier-table binding or its name) and then to that band's representative level.
- **Magic Item Forge — roll-then-refine magic-item assembler.** A new `MagicForgeApp` window (ApplicationV2 singleton, opened via `game.shadowdarkEnhancer.forge.open()`) assembles a magic item from the GM's loaded attribute tables. Clicking Forge calls `MagicForge.rollDraft`, which picks a type with a d6 (armor, weapon, potion, scroll, wand, or utility), draws descriptive text for the base, feature, benefit, curse, and personality lines from the matching world RollTables named in `TYPE_TABLES`/`PERSONALITY_TABLES`, and applies the module's own count/bonus curves: `bonusFromRoll` maps 1d12 to a 0–3 enhancement, `benefitCountFromRoll` yields 0–2 benefits, and curse and personality each gate on a d6. The window exposes every part as an editable field with a per-row reroll die (`MagicForge.rerollPart`), add/remove-benefit controls, and curse/personality toggles. Create Item assembles the data via `assembleItemData` (building the description HTML and a Shadowdark `Weapon`/`Armor`/`Basic` type), applies the +N bonus, and drops the result into a find-or-create "Forged Items" folder. The bonus mechanic follows the live-verified Shadowdark shape: weapons get two non-transferred `add` ActiveEffects on `system.bonuses.attackBonus` and `system.bonuses.damageBonus` plus `system.magicItem`, while armor sets `system.ac.modifier` directly. A `forgeTableOverrides` world setting lets the GM point an attribute slot at a specific table UUID instead of relying on name matching.
- **Forge & Loot menu on the crawl bar.** The crawl strip's Forge & Loot button now opens a small popover menu offering Loot Generator and Magic Item Forge, wired to `game.shadowdarkEnhancer.loot.open()` and `game.shadowdarkEnhancer.forge.open()`. The menu is GM-only, positioned above the button, and dismisses on outside click. The button's left-click originally jumped straight into the Loot Generator (with the menu only reachable via right-click), but `6796492` repointed the primary left-click handler at the menu so both tools are offered without a hidden context menu; right-click still opens the same menu.
- **Forge the loot — upgrade a placeholder into a real +N item in place.** Loot rows that resolve to a magic placeholder (an item flagged magic whose document carries the module's `needsRefinement` flag) are tagged `forgeable`, and the GM gets a Forge button beside them — on both the loot delivery chat card and the Loot Generator's roll history. Clicking it opens the Magic Item Forge pre-seeded from the placeholder's name: `inferSeedFromName` parses the type from keywords (sword/axe/bow → weapon, mail/plate/shield → armor, plus scroll/wand/potion, defaulting to utility) and reads the bonus from a `+N` in the name, and `rollDraft` honors that seed instead of rerolling type and bonus. When the GM hits Create Item, an `onCreate` callback rewrites the original loot entry in place — repointing its `uuid`, `name`, and `img` at the freshly forged item and clearing the `forgeable` flag — so the card's Claim/Give flow now hands out the real, working +N item rather than the placeholder. On the chat card this is guarded against forging an already-claimed entry, both by the template (the Forge button only renders for unclaimed rows) and by `_handleForgedReplace` bailing when the entry is already claimed.
- **Loot Setup onboarding screen for binding your own treasure tables.** A guided `LootSetupApp` window (ApplicationV2, single-instance) presents four labeled slots — Treasure Levels 0-3, 4-6, 7-9, and 10+ — each annotated with its Shadowdark Core Rulebook page reference and a synthetic format hint. Because the actual treasure tables are The Arcane Library's content, the module ships none of it; instead each slot has a textarea where the GM pastes the table from their own copy (or the free Quickstart Set). "Import & bind" runs the pasted text through `TableImporter.parse`, creates a world RollTable named for the slot and filed under Imported Tables/Loot with a `loot` category tag, and writes the new table's UUID into the `lootTierTables` setting keyed by that tier. A progress line reports how many of the four tables are ready, and bound slots show a green check badge with the table name. All write actions are GM-gated and re-render on success; empty or unparseable input raises a warning notification instead of binding.
- **Bind an already-imported world table to a loot tier.** When the world already contains RollTables, each slot in the Loot Setup screen also offers a "Use an existing table…" dropdown (alphabetized, with the currently-bound table preselected) and a Bind button, so a GM who has already imported their treasure tables can wire them to a tier without re-pasting. Selecting a table and clicking Bind writes its UUID into `lootTierTables` for that tier and re-renders.
- **Set up loot tables button, first-run GM nudge, and openSetup API.** The Loot Generator window gains a "Set up loot tables" button (after Roll for Selected Token) that opens the Loot Setup screen; the button gets a `needs-setup` highlight outline whenever fewer than all four tiers are bound. On the first `ready` after install, a GM whose `lootTierTables` has fewer than four bound tiers sees a one-time info notification pointing them to that button, tracked by a new world-scoped `lootSetupSeen` boolean so it never fires twice. The screen is also exposed programmatically as `game.shadowdarkEnhancer.loot.openSetup()`.
- **Roll Tables hub — a status dashboard for every canonical Shadowdark table.** A new Roll Tables button on the crawl bar (and `game.shadowdarkEnhancer.tables.openHub()`) opens `RollTablesApp`, an ApplicationV2 dashboard that reconciles the shipped table catalog against the live world. `TableHub.buildRows()` walks the manifest and classifies each entry as `system` (the Shadowdark compendium `shadowdark.rollable-tables` ships it), `imported` (a matching RollTable exists in this world), or `missing` (neither — the GM must add it from their own book). Rows are grouped into collapsible category/sub-category sections mirroring the Core Rulebook's own organization, each with a summary tally. World tables are matched EXACTLY when they carry the module's `manifestId` flag, and best-effort by normalized name for tables imported before this feature — with a source-hint guard (`worldSourceHint`) that rejects cross-book false matches so a Core entry won't bind to a same-named Cursed Scroll table.
- **Row-count verification against shipped fingerprints.** The manifest ships a content-free fingerprint per table — `rows` (expected result count) and an optional one-way `hash` — and never any book text. For each imported table the hub runs the pure `verify()` comparison (`table.results.size` vs. the expected `rows`) and shows an `N/expected rows` chip that turns from green to amber when the counts disagree, surfacing a Re-import button so the GM can re-paste from their copy. Row count is the load-bearing signal; hash comparison only fires when both sides carry a hash, otherwise it's skipped and not required to pass.
- **Status and source filter chips.** The summary tally doubles as a status filter: clicking the All / In system / Imported / Partial / Missing chips toggles the visible rows, and a second row of source chips (Core, CS1–CS6, Western Reaches) filters by book — the two Western Reaches guides stay distinct in the data but share one chip via its `match` list. The two filters compose, and the status counts re-scope to the active source so the chip numbers stay honest. Double-clicking any row that resolves to a real table opens its RollTable sheet to roll or review.
- **Seeded Missing→Import that stamps a manifestId flag.** Each Missing (or row-count-mismatched) entry gets an Import button that opens the existing Roll Table Importer pre-filled from the manifest — name, die, page, inferred `formula` (via `formulaFromDie`), the entry's Category and Sub-category, and its `manifestId`, plus matrix/grid metadata. When that import is created, the importer assembles a Category/Sub-category folder path and `createTable` files the table under nested `Imported Tables` folders matching the hub's layout, then stamps the `shadowdark-enhancer.manifestId` flag onto the new RollTable, so the hub thereafter matches it exactly by flag instead of by fuzzy name. The GM only has to paste the rows.
- **Matrix and grid auto-split with shipped per-cell width fingerprints.** Manifest entries that are multi-column grids (e.g. NPC Qualities, the Adventure Generator, Rival Crawler party names) carry `matrix: true` with a `columns` list, and the importer's `parseMatrixByColumns` splits one pasted grid into N per-column RollTables, each stamped with a per-column manifestId (`columnManifestId` → `entryId:column-slug`). Such entries show a status of `partial` until all N sub-tables exist, with a `present/total imported` badge. To make the split deterministic even from a single-spaced PDF copy where column alignment is lost, the manifest ships a `widths` fingerprint — the per-row word count of each cell (a count, never the words themselves) — and when a row's widths sum to its token count the parser slices cells by those counts authoritatively, falling back to delimiter/token heuristics with a per-row warning otherwise.
- **Table enrichment — monster @UUID links and treasure compendium items.** Imported encounter and treasure tables can be linked to their compendia via per-row Link buttons and the hub's Link encounters / Link treasure bulk actions (also `game.shadowdarkEnhancer.tables.enrich(uuid, kind)`). For encounter tables — bringing them up to the system's Ruin-Encounters standard — `enrichEncounterText` rewrites each result's text into the standard `description` field, wraps bare dice counts in inline rolls (`2d4` → `[[/r 2d4]]`), and embeds `@UUID` links to monsters found in the world's `shadowdark.monsters` compendium — matching whole words case-insensitively, longest-name-first, non-overlapping, and preserving the text's own casing and plural. For treasure tables it links each row into a real compendium Item through the loot catalog. Enrichment is GM-only, idempotent (already-linked spans and inline rolls are protected so re-running never double-links), and ships no content — it only wires the GM's own tables to compendia already in their world.
- **Monster Mutator: clone an NPC, apply mutations, spawn a mutated copy.** A new mutation pipeline (`scripts/encounter/monster-mutator.mjs` + `mutation-data.mjs`) carries a 76-entry catalog drawn from Shadowdark's own tables — "Make it Weird" splits into Physical Form, Combat, and Mind & Magic (12 each), and the Monster Generator supplies 20 Strengths and 20 Weaknesses. Each mutation's `apply(draft)` rewrites the Creator's draft model in place against real NPC schema fields: AC and level deltas, new `NPC Attack` / `NPC Special Attack` actions, innate spellcasting (`_makeSpellcaster` sets the spell-attack bonus to track level per RAW), ability-modifier bumps, and movement notes for flight/swim/burrow/teleport; everything abstract (immunities, gazes, senses, behaviors, damage vulnerabilities) becomes a free-form `NPC Feature`. `createMutatedActor(baseUuid, mutationIds, customName)` clones a compendium-or-world source via the Creator's `actorToDraft`, applies the mutations, and builds a brand-new world actor through `draftToActorData` so the original is never touched, stamping provenance under `flags[MODULE_ID].mutation` (base UUID, base name, mutation IDs, timestamp) and posting a chat card that lists the applied mutations. It is exposed at `game.shadowdarkEnhancer.mutator.create`.
- **Mutations section in the Monster Creator.** The Creator gained an in-window Mutations panel: category pills filter the 76 boon/bane cards, clicking a card toggles it into the selection, and a live preview shows the mutated name assembled from each mutation's prefix/suffix fragments (`generateMutatedName` guards against re-stacking a prefix the base name already leads with). "Apply to Draft" mutates the in-progress draft in place, while "Create Mutated Copy" deep-clones the draft and spins off a new world actor without disturbing the draft you're still editing — both paths run the exact same `applyMutations` engine so a mutation is defined only once. A "Clear" action drops the current selection. A `getConflict`/`conflictGroup` machinery is wired for future mutually-exclusive mutations, though no current RAW entry declares one.
- **Shared NPC index behind Browse and the bestiary loader.** A common row model (`scripts/encounter/npc-index.mjs`) now converts Shadowdark NPC actors into a compact, browse-friendly shape using native stats — level, current/max HP, AC, alignment code, movement with notes, summarized attacks, feature names, spellcasting, and dark-adapted — rather than a ported Vagabond model. `createNpcIndexRow` summarizes attacks across `NPC Attack` and `NPC Special Attack` items (per-attack count, best attack bonus, melee/ranged/special kinds, and a DPR estimate computed by `averageDice` from the damage formula). `filterNpcIndexRows` supports name search, alignment, level/HP/AC ranges, movement type, dark-adapted, spellcaster, ability/feature search, and attack-kind filters, and `sortNpcIndexRows` handles numeric columns with NaN sorted last. Both the Browse NPC window and the Creator's bestiary-loader sidebar draw from this single index (the loader routes through the same EncounterBrowse load/filter/sort pipeline) so their filtering and sorting behave identically across world, scene, and compendium sources.
- **Spell picker attaches real rollable spells to an NPC.** The Spellcasting section gains a compendium-backed picker built on a new `spell-index` data layer that reads compendium and world `Spell` items by index (not full documents) so searching hundreds of spells stays fast. Type a name or pick a tier and matching spells appear (capped at 40, sorted by tier then name); clicking + attaches one, with already-attached spells flagged and shown as removable chips. Attaching resolves the full spell source via `fromUuid` and stashes its `toObject()` so save pushes it verbatim as a fresh embedded copy. Loading an existing NPC that already carries Spell items round-trips them back into the picker.

### Changed
- **Bundled Shadowdark treasure tables stripped for copyright.** The four Shadowdark treasure tables previously shipped verbatim in `treasure-data.mjs` and were reachable at runtime through `loot-catalog.buildCatalog` and the `game.shadowdarkEnhancer.loot.buildCatalog` API. That bundled text is gone: `TREASURE_TABLES` is now metadata-only band records (`{id, min, max, label}`) used purely for level→tier resolution, `buildCatalog` and its API entry are retired, and the now-unused `parseTables` / `TREASURE_TABLES` imports were dropped from `loot-catalog.mjs`. The generation engine instead draws from GM-supplied tables (loaded from the GM's own rules via the Roll Table Importer or Loot Setup) and fabricates a real item at roll time whenever a row isn't already catalogued, so generation still yields claimable items with zero bundled rules content.
- **Delivery card header now names the loot's source.** The chat card header prepends the batch source — typically the rolled table name (or, for combat-end drops, the defeated NPC's name) — ahead of the "Loot — Treasure {tier}" label. The source is persisted into the card's message flags so it survives re-renders after claims and coin assignment.

### Fixed
- **Roll Tables: active table now persists across window close/reopen.** The constructor was reading `encounterTableUuid` (a full UUID like `"RollTable.abc123"`) into `_selectedTableId` and then treating it as a bare table ID for `game.tables.get(...)` — the lookup always failed, so the dropdown fell back to "-- Select Table --" on every reopen even though the active table was still configured. Now resolves UUID → ID at construction via `fromUuidSync`. Also replaced the non-standard `game.tables.getByUUID(...)` call in `rollActiveTable` with `fromUuidSync` for consistency.
- **Roll Tables: Place button now places tokens one at a time at the cursor.** Original implementation used `ev.data.getLocalPosition(...)` (PIXI v6 API) — broken on Foundry v13 / PIXI v7+ where federated events have no `.data` field, so the handler threw silently and nothing placed. First fix swapped to camera-viewport-center placement; this revision restores per-click placement (better UX, more like Vagabond's drag-from-sidebar feel) using DOM-level `pointerdown` + `canvas.mousePosition` instead of the PIXI federated event chain — capture-phase + `stopPropagation` so Foundry's TokenLayer doesn't intercept. Click N times to place all N tokens; press Esc to cancel the remainder; toast shows progress between clicks. Compendium actors are still imported as world actors first.
- **Roll Tables: placed tokens now show the correct image.** Many `shadowdark.bestiary` NPCs have their illustration in `actor.img` while their `prototypeToken.texture.src` is the default mystery-man path — so `actor.getTokenDocument()` returned a blank-looking token. Detect that case and fall back to `actor.img` for the placed token's texture so the placed token matches what you see in the table preview and on the actor sheet.
- **Action menu dropdown was unselectable** after the click-transparency fix below. The dropdown panel is mounted as a sibling of `.sde-strip-inner` (not a descendant), so it inherited `pointer-events: none` from the wrapper. Added explicit `pointer-events: auto` on `.sde-strip-action-panel` so the tabs and item buttons inside it receive clicks again.
- **Top strip no longer eats clicks meant for other modules' UI.** The strip's outer positioning wrapper (`#shadowdark-enhancer-strip`) spans the full top region of the viewport for layout purposes but is mostly empty visual space — only `.sde-strip-inner` (cards + gradient) is actually visible. The `.sde-strip-visible` modifier was overriding the base `pointer-events: none` back to `auto`, which made the entire 1253×140 wrapper rectangle a click trap. Now the wrapper stays click-transparent always; `.sde-strip-inner` carries `pointer-events: auto` so the visible content still receives clicks. Also lowered `z-index` from `65` to `50` so we sit appropriately above the canvas but below Foundry's sidebar/hotbar and other module overlays. Fixes a conflict where shadowdark-extras' tray handle couldn't be clicked to close once expanded.
- **OoC initiative now includes DEX modifier** (matching the combat tracker). Previously the formula was `1d20 + roll.initiative.bonus`, which is just the extra-bonus field most PCs leave at 0 — so a DEX 14 PC was rolling a flat d20. Now mirrors the system's `_ActorBaseSD._modifyRollData` exactly: `1d20 + abilities.dex.mod + roll.initiative.bonus`, advantage applied via `shadowdark.dice.applyAdvantage`. OoC and in-combat initiative now produce identical totals for the same actor.
- **OoC initiative chat card now uses the Shadowdark system's native roll-card style** — same look as the system's Attack Roll / Damage Roll cards, including the reroll-icon affordance and prominent total. The InitiativeManager dispatches through `shadowdark.dice.rollFromConfig` (which is what `actor.system.rollAttack` / `castSpell` use internally) instead of the generic `Roll#toMessage`. Falls back to the generic path if the system API isn't available.
- **Reroll button now syncs the new total back to the strip.** The system's reroll-icon creates a fresh chat message via `rollFromConfig` rather than updating the original, so previously the strip's badge kept the old number. The rollConfig now carries a `sdeOocTokenId` tag; a `createChatMessage` hook reads the new total from any message bearing that tag and updates `CrawlState.oocInitiative` so the badge re-renders to match.
- **Out-of-combat initiative wasn't cleared between crawl sessions.** `startCrawl` and `endCrawl` now wipe `oocInitiative` so a fresh crawl always starts clean — previously a roll from an earlier session lingered and hid the dice button on the card.
- **Import-tab context always populated and conflict-dialog name always escaped.** The `importData` context block is now assembled on every render instead of only when the Import tab is active, because the import-tab markup lives in the DOM on all tabs and a null context would dereference `importData.*` and break the template. The name shown in the "Table Already Exists" conflict dialog is now run through `foundry.utils.escapeHTML` unconditionally (previously a `?.` optional call that fell back to the raw string), so a table name containing markup can't inject HTML into the dialog.
- **Loot rolls never yield "(nothing)" from blank table rows.** PDF-imported loot tables often carry empty TEXT rows with no text and no document link, and a draw landing on one produced an empty result. Each of the requested rolls now re-draws (up to 12 attempts) until the draw produces actual content — a linked item, a non-zero coin amount, or real flavor text — and a zero-sum coin result no longer counts as content, so a roll always returns something meaningful while a mostly-empty table still can't loop forever.
- **Give recipient picker uses DialogV2.wait().** The Give-to-Player recipient dialog was rewritten from a hand-rolled `new DialogV2(...).render()` wrapped in a Promise to the module's proven `DialogV2.wait()` pattern. The chosen actor id flows out of the OK button's callback return; Cancel and closing the dialog resolve to null, so a dismissed picker no longer gives the item to anyone.
- **Readable Claim/Give/Assign buttons on the dark loot card.** The card's buttons inherited Foundry's default chat-button styling, which rendered the labels dark-on-dark and unreadable against the card's dark background. The Claim, Give, and Assign buttons are now styled with element+class selectors specific enough to win the cascade — a solid accent-colored Claim, an outlined Give, and a hover brightening — so the labels stay legible.
- **Loot card item name no longer stacks one letter per line.** In a narrow chat sidebar the non-wrapping flex row let the fixed-width Claim/Give/Forge buttons consume all the space, squeezing the item name down to roughly one character and stacking it vertically. The row now wraps and the name has a 6rem flex basis and min-width with `overflow-wrap: anywhere`, so the buttons drop to a second line and the name wraps at word boundaries.
- **Rolled loot resolves to real Items, not self-referencing TableResults.** Reading the linked item UUID had fallen back to the TableResult's own id, so every text row was treated as a document pointing at itself — claiming produced nothing real. The document UUID is now read only from `_source.documentUuid`; rows with no linked document (plain text rows) fall through to the link/fabricate path that builds a real claimable Item. Rolls now resolve to actual Items and a claim creates a real item on the actor.
- **TableResult uuid read avoids the v13 deprecation getter.** Resolving a result's document previously read `documentCollection`/`documentId`, which trip the v13 `TableResult#documentCollection` deprecation getter on every document-result roll. The lookup now prefers `documentUuid`/`uuid` and reads the underlying collection/id from `_source`, and the result classifier likewise checks `_source`, so live rolls are warning-free.
- **Forge drew empty attribute text after the v13 TableResult split.** `MagicForge._drawText` read each drawn row's content from the deprecated `TableResult#text` getter, which in Foundry v13 returns the (usually empty) description half of the old field — so every base, feature, benefit, curse, and personality line came back blank, leaving the forge composing generic names like "+1 Weapon" and logging a v15-breaking deprecation warning on each draw. It now reads `name || description`, restoring real table text (e.g. composing "+1 Greatsword" from the base-weapon table) and silencing the warning.
- **Loot Generator window rolls and labels a picked table at its real tier.** The window's roll path always passed level 0 to `LootGenerator.generate`, so hand-picking a Levels 10+ treasure table still produced a card labeled tier 0-3 / level 0 — the visible GM workflow ignored the tier bindings entirely. New `LootGenerator.tierForTable` resolves a table's tier by reverse-lookup in `lootTierTables` first, then falls back to inferring it from the table name, and `levelForTier` returns that band's minimum character level; the window now rolls at the resolved level. Each of the 0-3, 4-6, 7-9, and 10+ tables now labels as its own tier, and an unbound table falls back to level 0 without error.
- **Use-existing controls in Loot Setup never rendered.** The existing-table dropdown and Bind button were gated by `{{#if hasTables}}` inside the per-slot `{{#each slots}}` loop, where `hasTables` resolved against the slot context — which has no such property — and was always falsy, so the entire bind-existing path shipped invisible and non-functional. The guard now reads `@root.hasTables`, restoring the select and Bind button on every slot when the world has tables.
- **Escape world- and table-derived text in hand-built HTML (XSS hardening).** Several paths built markup by interpolating untrusted strings — actor and token names, portrait `img` src paths, table-derived row text, forged item feature/benefit/curse/virtue/flaw/trait copy, and loot unique-feature text — directly into `innerHTML`, chat cards, and item descriptions. A determined value like `<img src=x onerror=...>` would have executed. All of these now route through a new `util/esc.mjs` `esc()` helper that encodes `& < > " '`, covering the magic-item forge descriptions, both loot-delivery create paths plus the recipient option label, the crawl-strip member name and portrait, the monster-mutator actor name and portrait, and the NPC action-menu item label.
- **Gate raw-socket move rollback and crawl-state pushes on sender identity.** The `movement-tracker` move-rollback handler and the `crawl-state` state-push handler previously acted on any inbound socket message, relying only on UI gating. Both emitters now stamp the sender's `userId` on the message, and the receivers validate it: a rollback request is honored only when the claimed sender is a GM or an owner of the token's actor, and a crawl-state push is accepted only when the claimed sender is a GM. Note that raw `game.socket` sender ids are advisory rather than authenticated, so this stops casual and accidental cross-client misuse rather than a forged-id attack; the GM-only world setting remains the authoritative store for crawl state.
- **Migrate TableResult field reads to the v13 API (no more deprecation warnings).** Foundry v13 deprecated `TableResult#text`, `#documentCollection`, and `#documentId`, emitting a console warning on every read — which fired each time the Encounter Roller opened with an active table. The roller now resolves body text through a new `_resultBody(r)` helper that reads `description || name || text` (v13-first, keeping the legacy `text` fallback for unmigrated tables) and treats `TableResult#uuid` as the canonical document-reference check in the table preview, monster parsing, and roll-count scans. Saving a built encounter as a Roll Table now writes each result's title to `name` instead of `text`, round-tripping cleanly with the new read path.

## [0.1.22] — 2026-05-15

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Out-of-combat initiative during crawl rounds.** Each PC card in crawl mode now shows the same per-card blue d20 dice button — click rolls `1d20 + system.roll.initiative.bonus` (advantage applied via the system helper) through `Roll#toMessage`, so the chat card and Dice So Nice both fire just like a combat initiative roll. Result stored in `CrawlState.oocInitiative` and the strip cards reorder by initiative descending. Useful for surprise/reaction order, marching order checks, anything that needs initiative without firing up the combat tracker.
- **"Reset Init" button on the crawl bar** (visible only when at least one OoC initiative roll is stored). Clears `oocInitiative` so the dice buttons return on each card for a fresh round.

## [0.1.21] — 2026-05-15

### Changed
- **Action menu (Weapons / Spells / Abilities) now available in crawl mode too.** Previously the hover-tab dropdown was combat-only. Players need to cast utility spells, browse weapons, or trigger class abilities during exploration too — the gate has been dropped, so any card the user owns shows its action menu in any mode.

## [0.1.20] — 2026-05-15

### Fixed
- **Crawl-strip initiative dice click now triggers chat cards and Dice So Nice.** Previous version called `Combatant#rollInitiative()` directly which bypasses Foundry's message pipeline (no chat, no 3D dice). Now routes through `Combat#rollInitiative([id])` which is the same path Foundry's sidebar combat tracker uses — generates the "Avorn rolls for Initiative!" chat message and Dice So Nice picks up the 3D roll automatically.

## [0.1.19] — 2026-05-15

### Fixed
- **Roll Initiative dice button could stay visible after rolling** in some edge cases (slow hooks, custom dialog flows, etc.). Added a defensive explicit `queueRender()` after the dice click — the existing `updateCombatant` hook already covers the normal path, but this guarantees the dice icon refreshes once the roll commits, even if a third-party module delays the hook.

## [0.1.18] — 2026-05-15

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Per-card Roll Initiative dice button.** In combat, every combatant card whose `initiative` is null and whose actor the user owns (or the GM) now shows a glowing blue d20 in the top-right corner. Clicking it calls `combatant.rollInitiative()` and the button disappears once an initiative is set. Pulses gently to invite the click.

## [0.1.17] — 2026-05-15

### Fixed
- **Luck pill showed `1` instead of `0` in Pulp Mode when the count was actually zero.** Shadowdark's Pulp Mode (`shadowdark.usePulpMode` setting) makes Luck numeric and ignores the classic-mode `available` boolean. The strip was reading `available: true` (leftover from before pulp mode was enabled) and showing 1 even when `remaining === 0`. Now the display gates on the setting: pulp mode shows `remaining` directly; classic mode keeps the existing `remaining > 0 ? remaining : available ? 1 : 0` logic.

## [0.1.16] — 2026-05-15

### Fixed
- **Active-turn highlight stuck on the wrong token after rolling initiative mid-combat.** When the GM starts combat BEFORE rolling initiative (a common mis-step), the active-turn pointer sticks on whoever was first by default order. Once initiative gets rolled, Foundry re-sorts `combat.turns` but preserves the previously-active combatant's index — so the highlight stayed on the wrong token even though the cards visually reordered. Now: on any initiative change in round 1, once every combatant has an initiative, the active turn snaps to position 0 (the actual top of the order). Debounced so a `rollAll()` burst lands once.

## [0.1.15] — 2026-05-15

### Fixed
- **Bar didn't show the "Begin Encounter" intermediate state when you pressed Combat.** The bar's render logic already had the right branches, but `CrawlState` only listened for `combatStart` (fires after `startCombat()`), so after the Combat button created+activated the encounter the mode stayed `crawl`/`off` and the bar rendered the crawl branch. CrawlState now also listens for `createCombat` — pressing Combat flips mode to `combat` immediately, the bar renders `Begin Encounter | Add Tokens | Delete Encounter`, and clicking Begin Encounter calls `combat.startCombat()` which swaps the button to `End Encounter`.

## [0.1.14] — 2026-05-15

### Changed
- **PC Abilities tab now lists only `Class Ability` items** (the "Special Abilities" section on the character sheet — e.g. Avorn's Petrifying Gaze). Excludes passive Talents (Stone Skin, Ambitious, etc.) which belonged in the sheet's Talents block, not Special Abilities.

## [0.1.13] — 2026-05-15

### Changed
- **AC moved out of the pill row, now displays as a small badge directly beneath the actor's name.** Frees up horizontal space on the bottom pill row, which was getting crowded with Luck + Movement on PC cards.

## [0.1.12] — 2026-05-15

### Fixed
- **Luck pill never showed 1 when the actor had an unspent base Luck Token.** `_extractData` was reading `system.luck.remaining` first — but the base Shadowdark Luck Token lives at `system.luck.available: true` with `remaining: 0`. So a fresh PC with one unspent token displayed 0. Now: `remaining > 0` → show remaining; else if `available` → show 1; else 0.
- **Luck pill is now click-to-spend.** Clicking the shamrock pill on the strip calls `actor.system.useLuckToken()` and re-renders. Cursor + hover styling applied only when there's actually a token to spend.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **AC pill on every card** (PC + NPC). Reads `actor.system.attributes.ac.value`. Renders as a small `AC 16` pill before the Luck/Movement pills. NPCs without AC fall back gracefully (no pill rendered).
- **PC Abilities tab** in the per-combatant action menu. New third tab (after Weapons / Spells) listing `Talent` and `Class Ability` items. Clicking dispatches to `actor.system.useAbility(itemUuid)` — passive talents (like "Ambitious") open a description card, active ones (like Avorn's "Petrifying Gaze") trigger their roll/check. Tabs hide when empty, so a Cleric without spells shows only Weapons + Abilities.

## [0.1.11] — 2026-05-15

### Changed
- **`far` mapping updated to 120 ft** (was 60 ft in v0.1.10). Far is "very long distance per turn" — distinct from `doubleNear` (60 ft). `special` and missing values still fall back to `combatMovementDefault` (30 ft).

## [0.1.10] — 2026-05-15

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Per-NPC combat speed from `actor.system.move`.** NPCs in combat now use their statblock movement enum to compute the budget instead of the flat `combatMovementDefault` (30 ft) that PCs use. Mapping (from `shadowdark.config.NPC_MOVES`):

  | `system.move` | ft |
  |---|---|
  | `none` | 0 |
  | `close` | 5 |
  | `near` | 30 |
  | `doubleNear` | 60 |
  | `tripleNear` | 90 |
  | `far` | 60 |
  | `special` / missing | falls back to `combatMovementDefault` |

  Player Characters always use the module setting (Shadowdark has no per-PC speed). Crawl mode keeps the flat budget for everyone (overland pace, NPCs travel with the party).

### Changed
- **`MovementTracker.budgetFor(mode, tokenDoc?)` is now actor-aware.** When a `tokenDoc` is passed, the budget is computed from `_getBaseSpeed(actor, tokenDoc)` which reads the per-NPC enum; otherwise falls back to the mode setting. Strip's `_extractData` now passes the tokenDoc so an Acolyte's `60/60ft` reflects its `doubleNear` and a Snow Ape's `90/90ft` reflects its `tripleNear`. PCs still show `30/30ft`.
- **`remainingFor` fallback** now uses the same actor-aware budget when no `moveRemaining` flag is stored — so newly placed NPC tokens display their correct budget immediately, without needing to be added to a roster or move once.

## [0.1.9] — 2026-05-15

### Changed
- **Movement readout now shows over-cap overflow as a negative.** Previous versions floored `moveRemaining` at 0 once a token exceeded its budget — losing the information about how far over they went. When enforcement is off (the default for combat), the strip now displays the overflow as a negative number: e.g. moved 50 ft with a 30 ft budget renders as `-20/30ft` in red. Crawl enforcement (on by default) still blocks moves that would exceed budget, so crawl mode rarely goes negative unless the GM turns enforcement off.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- `.sde-strip-pill-over` CSS class — applied to the Mv pill when `moveRemaining < 0`. Red text, soft red background, bold weight, red walking icon. Stands out at a glance vs. the normal green pill.

## [0.1.8] — 2026-05-15

### Changed
- **Movement tracker rewritten as a faithful Vagabond Crawler port (deduction model).** The previous cumulative-`usedMovement` accumulator is replaced with Vagabond's `moveRemaining` deduction pipeline:
  - Each tracked token carries a `moveRemaining` flag (feet left this turn). Reset to full budget on `combatStart`, on every combat round/turn change, and at `startCrawl` / `nextCrawlTurn` / when added mid-crawl.
  - `preUpdateToken` computes the segment distance from `_source.x/y` (avoids Foundry v14's animation interpolation) and caches it in `_pendingDeduct[tokenId]`. `updateToken` reads the cache, subtracts from `moveRemaining`, deletes the entry, and re-renders the strip.
  - 5-ft rounding applied at every distance computation.
- **`SDETokenRuler` subclass (ported from Vagabond's `VCSTokenRuler`).** Extends `foundry.canvas.placeables.tokens.TokenRuler`. Walks the waypoint `previous` linked list summing pending `cost`, then colors segments + grid highlights green within budget, red over. Registered via `CONFIG.Token.rulerClass` for new tokens; explicitly installed on existing canvas tokens via `_installRulers()` from `init()` and on every `canvasReady`.
- **Rollback teleports + refunds.** The "Rollback Movement" token-HUD button teleports the token back to its turn-start position (with `teleport: true, animate: false` to bypass walls and skip movement accounting) and refunds the full base speed. Player clicks relay to the GM over the module socket.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **`combatEnforceBudget` setting** (default `false`). Mirrors `oocEnforceBudget` for combat mode. Off by default — Shadowdark combat traditionally relies on player honesty, not hard enforcement.
- **`MovementTracker.remainingFor(tokenDoc, mode)`** — reads the per-token `moveRemaining` flag directly, falling back to the full mode budget when unset. The strip's `_extractData` now uses this instead of computing `budget - used`.
- **`controlToken` hook** clears stale ruler ghosts when token selection changes.

### Adaptations from Vagabond
- No per-actor speed lookup — budget comes from module settings (`combatMovementDefault` / `oocMovementBudget`).
- No Rush mechanic (combat caps at `moveRemaining`, floors at 0). No overloaded check. No terrain difficulty regions.
- No fly/swim/climb effective-mode resolution.
- Actor types `Player` / `NPC` (capitalized).
- `CrawlState.members` is a flat array of token IDs (Vagabond uses `[{actorId, tokenId, type}]`).
- `moveRemaining` stored on the **token** (not actor), since members are tracked by tokenId and the same actor may have multiple tokens.

## [0.1.7] — 2026-05-15

### Fixed
- **Movement tracker now counts cumulative path, not displacement from origin.** Previous versions measured straight-line Chebyshev distance from a fixed anchor to the token's current position — so moving forward 3 squares then back 2 displayed `1 square used` even though the player actually moved 5 squares. The tracker now accumulates the delta of every position change into a `usedMovement` flag per token, matching how TTRPG movement actually works:
  - Forward 3 → +15 ft
  - Back 2 → +10 ft (total 25 ft used, not 5 ft)
  - Back 1 more (returned to origin) → 30 ft used
- **Resets**:
  - Crawl: `Start Crawl`, `Next Crawl Turn`, and adding new members all reset `usedMovement` to 0 for the affected tokens.
  - Combat: `combatStart` resets all combatants; `combatTurn` resets only the new active combatant.
  - `Rollback to Turn Start` also resets `usedMovement` to 0 (you're back at the start of your turn).
- **Enforcement now uses cumulative.** With `oocEnforceBudget` on, a proposed move is refused if `currentUsed + delta > budget` — so the 90 ft crawl budget applies to total movement across the whole turn, not just current displacement.

## [0.1.6] — 2026-05-15

### Fixed
- **Movement tracker no longer reports fluctuating/random distances.** Foundry v14's TokenDocument `.x/.y` properties interpolate during the canvas movement animation — reading them mid-flight returned an in-between coordinate. The strip's render hooks fire many times during a drag, so the displayed "used" number bounced around and snapped to weird values. Movement tracker now reads `tokenDoc._source.x/y` (the data-model coords) for both anchor capture AND distance computation. The displayed used/budget is now stable from the moment the move commits.
- **Newly added crawl members had no anchor.** When the GM clicked "Add Tokens" mid-crawl to add a token that wasn't on the scene at `Start Crawl` time, the new token had no `crawlAnchor` flag → `usedFor` returned 0 → movement display stuck at full budget regardless of how far the token moved. `addMembers` now calls `MovementTracker.captureCrawlAnchorsFor(newIds)` so anchors are captured at the moment of joining.

## [0.1.5] — 2026-05-15

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- **Game Master card in crawl mode** — out-of-combat strip now always renders a synthetic GM card at the end of the heroes row (cowled figure + crown badge). Represents the GM's turn in the crawl loop (encounter rolls, light ticks, etc.). Hidden in combat mode where Foundry's tracker drives turn order.

## [0.1.4] — 2026-05-15

### Fixed
- **PC weapon click did nothing.** `actor.system.rollAttack(weaponUuid)` takes a UUID, not an item ID — the menu was passing the ID so `fromUuid()` returned null silently. Now passes `item.uuid`.
- **PC spell click threw an error.** Same root cause for `actor.system.castSpell(spellUuid)`. Now passes `item.uuid`.
- **Strip render starved when canvas idle.** Reverted from `requestAnimationFrame` to microtask debounce (`Promise.resolve().then`) for the render queue. Foundry's canvas can pause rAF callbacks when the scene is idle, which prevented state-mutation re-renders (e.g. members added via Add Tokens) from landing without a manual refresh. Same fix as v0.1.0; regressed in v0.1.2's Vagabond port and now back.

### Changed
- **Strip combat order now mirrors initiative order, not heroes/NPCs split.** Combatants render as a single flat list in `game.combat.turns` order (respects the system's Clockwise Initiative setting). The `HEROES` and `NPCS` section labels are dropped in combat mode. Crawl mode still shows a `HEROES` group for clarity since it's PCs-only.
- **Crawl-mode strip is now opt-in via Add Tokens.** Previously the strip auto-included every Player token on the scene. Now `CrawlState.members` holds the explicit roster, populated by the bar's "Add Tokens" button when in crawl mode (mode-aware: combat mode still adds to the combat tracker). Starting a Crawl initializes with an empty roster; Ending a Crawl clears it.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.
- `CrawlState.members` (array of token IDs) + `addMembers(ids)` / `removeMember(id)` / `clearMembers()` mutators.

## [0.1.3] — 2026-05-15

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.

- **Action menu HUD dropdown** (ported from Vagabond Crawler's `npc-action-menu.mjs` UI shell). During combat, each owned combatant card shows a hover-revealed tab strip BELOW the card:
  - **NPCs** → `[Actions] [Abilities]` — Actions tab lists `NPC Attack` + `NPC Special Attack` items (with damage label, e.g. "Claws  1d4 piercing"); Abilities tab lists `NPC Feature` items.
  - **Players** → `[Weapons] [Spells]` — Weapons tab lists equipped `Weapon` items (with `system.damage.oneHanded`/`twoHanded` + `system.range`); Spells tab lists known `Spell` items (not lost) with `T{tier} {damageType}` label.
- **Click-to-act dispatch** routes through Shadowdark actor methods:
  - PC weapon → `actor.system.rollAttack(itemId)`
  - PC spell → `actor.system.castSpell(itemId)`
  - NPC attack → `actor.rollAttack(itemId)` / `actor.system.rollAttack(itemId)` / item-sheet fallback
  - NPC feature → opens item sheet (passive description)
- **Floating panel** is appended to `#shadowdark-enhancer-strip` (not the card) so it escapes parent `overflow:hidden` clipping. Hover behavior preserves Vagabond's grace-timeout pattern (200ms) so moving from the card to the panel doesn't dismiss it.
- **Auto-close** on combat turn change.
- **CSS hooks** for the menu — `.sde-strip-action-tabs`, `.sde-strip-atab`, `.sde-strip-action-panel`, `.sde-strip-ptab`, `.sde-strip-panel-{item,name,body,empty}`, `.sde-strip-menu-dmg` — all using existing `--sde-bar-*` palette variables.

### Notes

- The full ~500-line `CrawlerSpellDialog` from Vagabond was intentionally dropped — Shadowdark has no mana system, no spell delivery types, no template placement workflow, and no Vagabond Character Enhancer integration (alchemy/beast-form/Step Up/Virtuoso/Summon/Gold Sink/Talents). Casting a Shadowdark spell defers entirely to `actor.system.castSpell(itemId)` which the system already provides.
- NPC type detection uses `actor.type !== "Player"` (Shadowdark uses `Player` and `NPC` actor types).

## [0.1.2] — 2026-05-15

### Changed

- **Faithful Vagabond Crawler port** of the top strip + bottom crawl bar. The previous Shadowdark-Enhancer-original strip/bar styling has been replaced with a verbatim duplicate of Vagabond Crawler's visual contract: gold tabletop accent palette, dark/light theme variables, wall-to-wall portrait cards (130x160), HP gradient bar with overlay label, luck/movement pills with shamrock + walking-person icons, vertical HEROES/NPCS group labels, dimmed inactive cards with `is-turn` pulse animation, and the same bottom-bar button gradients (start, next, combat, danger).
- **CSS namespace migration**: `vc-` → `sde-`, `vcb-` → `sde-bar-`, `vcs-` → `sde-strip-`, `--vc-*` → `--sde-*`, `--vcb-*` → `--sde-bar-*`. `vagabond-crawler-*` IDs → `shadowdark-enhancer-*`.
- **Bottom bar** mounts into `#ui-middle` (natural block flow, no `position:fixed`). Shows Start Crawl in off mode; phase badge + Next Turn + Add Tokens + Combat + M2 placeholders + End in crawl mode; Begin/End Encounter + Add Tokens + Delete Encounter in combat mode.
- **Top strip** mounts into `#interface` with dynamic left/right edge calculation against scene-nav + sidebar (faithful to Vagabond).
- **Single crawl turn counter** displayed in the strip's left badge in crawl mode (replaces Vagabond's heroes/gm phase model — Shadowdark uses one counter).
- **Icon registry**: ported `scripts/icons.mjs` from Vagabond verbatim, paths fixed to `modules/shadowdark-enhancer/icons/`. Added `icons/dragon-head.svg`, `icons/light-sabers.svg`, `icons/shamrock.svg`.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.

- **M2 placeholder buttons** (Encounter, Lights, Rest, Forge & Loot) rendered in the crawl bar with the `.sde-bar-disabled` class — dimmed but visible to preserve the bar's visual rhythm. Clicking shows a "coming in a later milestone" notification.
- **Combat-mode strip controls** in the left badge: prev/next round + prev/next turn buttons stacked around the round number.
- **Activate / End Turn buttons** on combatant cards (GM only), revealed on hover.

### Removed

- `templates/bottom-strip.hbs`, `templates/npc-action-menu.hbs` — Vagabond builds DOM imperatively in JS, so these handlebars templates are no longer needed.
- `scripts/stat-panels/{hp-panel,movement-panel,luck-panel}.mjs` — Vagabond inlines stat HTML into the card's overlay; the panel modules are obsolete.
- `scripts/npc-action-menu.mjs` — the per-card HUD dropdown is replaced by Vagabond's hover-revealed action tabs (currently rendered as just `.sde-strip-card-wrap`; full dropdown content deferred).

### Notes

- The strip's data extraction reads `actor.system.luck.{remaining,available}` (with fallback) instead of Vagabond's `actor.system.currentLuck`. Shadowdark schema parity.
- Movement display always uses the module setting (`combatMovementDefault` / `oocMovementBudget`) since Shadowdark PCs have no per-actor speed field, and NPC `system.move` is a string we don't parse yet.

## [0.1.1] — 2026-05-14

### Changed
- **Layout split**: PC/combatant cards now live in a TOP bar; mode pill + action buttons live in a BOTTOM bar. Matches Vagabond Crawler's two-bar pattern.
- **HP visualization**: replaced text `HP n/max` with a green progress bar + value overlay (red gradient when value <= 0).
- **Movement visualization**: inline walking-person SVG icon + `used/budget ft`.
- **Section grouping**: top bar now shows `HEROES` (green) and `NPCs` (red) section labels with colored borders separating the two card groups in combat mode.
- **Round badge**: standalone circular badge on the far left of the top bar in combat mode; bottom bar's Turn counter shows just `Turn N/M` (round moved out).
- **HUD dropdown direction**: combat HUD now opens BELOW the active combatant's card (cards live at viewport top); trigger label flipped to "▼ HUD ▼".

## [0.1.0] — 2026-05-14

First milestone: bottom-anchored Crawl Strip for Shadowdark RPG.

### Added

- **A monster's sheet says what it can do each turn.** The Attacks box on an NPC sheet now opens with the book's own line, such as "Each turn: 2 Claw and 1 Bite", or "Each turn, one of:" followed by each option on its own row, so you can see which attacks go together and which are a choice. Each attack named there is a button for one swing, and the panel keeps count: "2 Claw" reads "1 Claw" after a swing and is struck out when spent, until the next turn. The system lists each attack separately and keeps the "and" / "or" only in the description.

- Bottom-anchored Crawl Strip mounted at the bottom of the canvas. Mode-aware header (off / CRAWL / COMBAT).
- Three-state mode model (`off` / `crawl` / `combat`) with world-setting persistence + socket sync. Custom `sde.stateChanged` hook for subscribers.
- HP, Movement, and Luck stat cells per card. HP cell + Movement cell turn red when at zero / over budget.
- Luck pips read `actor.system.luck` (Shadowdark base system fields). Click a filled pip to spend via `actor.system.useLuckToken()`. NPCs render `—`.
- Out-of-combat marching-order initiative (`1d20 + bonus`, advantage via system's `applyAdvantage`); manual GM reset; result whispered to GM in chat.
- Crawl turn counter with per-token `crawlAnchor` capture; optional movement-budget enforcement (default 90 ft) via `preUpdateToken` hook.
- Combat-mode per-combatant cards in `game.combat.turns` order with active-combatant highlight and hidden-NPC filter (gated by setting).
- Bidirectional `token.hidden ↔ combatant.hidden` sync (GM-only).
- Movement tracker with `turnStart` flag capture on `combatStart` / `combatTurn`; cleared on `deleteCombat`. Chebyshev-distance grid math.
- Per-active-combatant HUD dropdown opening ABOVE the card: Status (HP ±1/±5, Spend Luck), Actions (Open Sheet passthrough), Movement (Rollback to Turn Start). Closes on outside-click and on `combatTurn`.
- HTML-escape helper (`scripts/util/esc.mjs`) used for actor name and portrait img-src interpolation.
- Coexistence warning notification when `shadowdark-crawl-helper` is enabled (suppressible via setting).
- Shadowdark-flavored palette (parchment/iron/torchlight) via CSS variables.

### Architectural decisions

- `MODULE_ID` lives in its own file (`scripts/module-id.mjs`) so other modules can import it at top level without participating in a circular-import temporal-dead-zone trap with the entry point.
- Render queue uses microtask debounce (`Promise.resolve().then(...)`) rather than `requestAnimationFrame` because Foundry's canvas pauses rAF callbacks when idle, starving renders.
- `oocInitiative` keyed by `tokenId` (not actorId) so duplicate-actor tokens in one scene get distinct rolls.

### Known limitations

- NPC `system.move` string ("near", "double near", "far", "near (fly)") not yet parsed; flat 30-ft combat budget for all NPCs.
- On-canvas ruler color does not turn red when over budget (Foundry v14 TokenRuler subclass API parity deferred). The strip's Movement cell turning red is the over-budget signal.
- If multiple `Combat` documents are created in quick succession the strip may briefly show "Round 0 / Turn 0/0" until the active combat settles.
