# Party

[← Wiki home](index.md)

An explicit native roster, shared items and party quests, without Shadowdark
Extras. Open from the Actors directory or Party token HUD,
or `game.shadowdarkEnhancer.party.open(party)`; it also works with no canvas.

## The sheet

One band across the top: the party's emblem tile, name and four numbers
(members, HP, AC, level), and on the right the
[Marching order](#formation-deploy-and-follow).

The **emblem** is a picture of the party: a game-icons.net icon on a coloured
tile. Whoever owns the Party (a GM, or a player the GM has made an owner) clicks
the tile to open a picker of 48 icons, 8 colours and a custom colour, and the
choice applies as it is made. A party that has chosen nothing wears the lantern
in amber. It is stored on the Party actor (`flags.shadowdark-enhancer.partyEmblem`,
`{ icon, color, iconColor }`), so it survives reloads and is the same for everyone.
The icons are bundled with the module (credited in CREDITS.md); the picker does not
need the Game-icons.net module. The pick also dresses the Party: the actor's portrait
wears the emblem as a hex-shaped tile, and every Party token wears it as a **standard** —
a pennant on a pole, planted on a stone base, the icon on the cloth (one file per
emblem and picture, kept in the world's `party-tokens` folder).
A player's pick writes the emblem at once, and the active GM's client makes those
pictures, because Foundry does not let a player upload a world file.

Under the header, a thin status bar shows up to three readouts, and each one is
left out when its data is not available (with none, the bar is hidden):

- **Today**: terrain, weather and hexes left, while this Party is the one
  travelling overland with a day open ([Hex Maps](Hex-Maps.md)). Terrain
  that is not known is omitted.
- **Light**: the burning light source with the most time left among the Party
  and its characters and hirelings, and its minutes. Nothing lit, nothing shown.
- **Rations**: the "Rations" stacks (Basic items) on the Party and its
  characters, the food camp spends. It is hidden when a member's items are
  hidden from you, because the total would be a partial one.

Under it the tabs: **Members**, **Items**, **Travel**, **Carousing**, **Quests**,
**Downtime**, **Warbands**, **Bastion** (only when the Party has a bastion) and
**Description**.

**Members** are two-column cards: portrait, name and class, an HP bar with
numbers, AC / LV / SLOTS / XP chips, the six ability modifiers as one small
line, and the member's active effect icons. Hirelings and mounts omit the
character-only chips. Characters, Hirelings and Mounts are grouped; click a
portrait or name to open the sheet, and a manager sees a remove (x) on hover.

**Bastion** lets the whole table look at the Party's [bastion](Bastions.md): the
Bastion actor whose Party field is this Party (a Bastion the viewer cannot observe
is not offered, and with none linked the tab is hidden). It shows the name, type
and art, AC, HP, rooms used out of slots, the treasury, a chip for each room (a
dashed chip is still being built), and last month's result: the newest monthly
disaster roll or Casino income in its log. One button, **Open bastion** for a GM
and **View bastion** for players, opens the bastion sheet, which is read-only
for anyone but the GM.

The sheet has a GM view and a player view. A player (anyone who cannot manage
the party) sees every member's full stats and the same tabs, but not the
**Place / Recall** pin, remove (x) or item and coin editing. The Marching order
switch shows as read-only status. Camping
lives under **Travel** and Carousing under **Carousing**, where each PC's owner
confirms their own choices.

## Roster and ownership

Create a native Party (an NPC with Enhancer's boolean Party flag), then add
Characters, Hirelings and Mounts by UUID. A Party OWNER manages its roster,
leader, formation and follow choices. Adding a new character
requires OWNER on that character. Party ownership does not authorize spending
another PC's coins or selecting their camping/carousing result.

Missing/deleted/compendium references are never matched by name or silently
removed: instead of a card each, the GM sees one note under the members saying how
many entries are missing, with a button that removes them from the roster. Removing a member removes only membership/leader/
slot references, not the Actor, token, inventory or history. Characters may be
in more than one Party; the selected activity uses one explicit Party.

Legacy flagged NPC Parties adopt in place: UUID, ownership, items and foreign
flags stay intact. Extras `type: Party` documents are not converted. Native
values win conflicts; repeated adoption does not overwrite edited values.

## Party token

The Party's token stands for the whole group on a scene. It is the token that
travels on a hex map, and the one Deploy, Recall and the HUD act on.

- **Where it comes from.** Create the Party actor yourself, or let the first
  **Start travel** on a hex map make one: with no Party in the world, no party
  token on the scene and nothing selected, a GM gets a new Party and its token in
  the hex at the centre of the view. If the world has Parties already, travel
  never picks the first or makes another; choose one. When exactly one
  Shadowdark Extras party exists, its token is used and no native Party is made.
- **What it looks like.** A friendly, linked token. On a hex map, Start travel
  gives it the party's standard: the pennant on its pole, in the emblem's colour
  with the emblem's icon on the cloth (the lantern in amber until one is picked;
  the stock black hex only if that picture cannot be made), drawn at 85 % of the
  cell so the map shows around it, one cell wide with no ring and no rotation. The
  actor's portrait keeps the emblem tile; the standard is the token's picture only.
  A larger token shrinks onto the hex under its old centre, and a token dressed at
  an older picture or size is re-dressed when travel starts. While the party is
  aboard a ship it wears the ship's token picture instead, at the same size, and
  gets the standard back at Disembark.
- **Aboard a ship.** The Members tab boards the party onto a ship: drop a Boat
  actor on it, or press **Board** next to a ship whose token is within one hex of
  the party token (a ship with no token on the map can be dropped anywhere). Any
  ship works, the party's own or one it pays passage on, and boarding costs no
  time. Boarding a ship that can't sail (short of crew, or sunk) works, with a
  warning that says why. The tab then reads **Aboard** with the ship's name and a **Disembark**
  link. While aboard, overland travel sails (see
  [Crawl Strip and Crawl Bar](Crawl-Strip-and-Crawl-Bar.md)), the ship's own token
  is hidden and the party token wears the ship. Disembark puts the ship's token
  back, visible, on the party's hex, wherever the GM happens to be looking; the
  ship stays there. The ship's Passengers tab is its own roster: who else is
  aboard never changes who travels, and its NPCs stand on deck in a sea
  encounter. The party's owner or a GM can board and disembark; the GM's client
  does the work, so a GM must be connected.
- **Linked only.** Deploy and Recall need a *linked* Party token on the scene.
  Without one they say so rather than guess; drag the Party actor onto the scene.
- **HUD.** Selecting it shows **Open Party** (for anyone with that Party)
  and, for a Party OWNER, **Import/Export Members**. The GM also gets
  **Safe rest** (the bed): a night at an inn for this party's members,
  anywhere, no hex map needed (see
  [Safe rest](Crawl-Strip-and-Crawl-Bar.md#tools)). Both are greyed out in
  combat.
- **Hex maps.** It carries no light and no sight there; see
  [Hex Maps](Hex-Maps.md) and
  [which token travels](Crawl-Strip-and-Crawl-Bar.md).

## Formation, deploy and follow

The header's right side is the **Marching order**: a switch, a status line and
the 3×3 grid, which remembers nine slots. Marching order is a dungeon thing, so
it is a visible switch rather than a setting. Off, the party is "Moving freely"
and the grid dims; on, the status names who leads. Click a portrait to make that
member the leader; drag one onto another cell to arrange. Overflow members
follow behind the grid. Marching order needs only the characters' tokens on the
scene: put them there by hand, or with Place. The Crawl Strip shows the same 3x3
order while the party marches, where it can be rearranged and switched on and
off too. No party token is required and
none is made. Following has no paused state: while the switch is on and the
members are out, they follow every move the leader makes. A member who
cannot take a step (a wall, a missing token) stays where they are and the rest
carry on; the next move tries again. The formation holds while the party walks:
each member goes to their slot around the square the leader stopped on. The
grid's top row is the front: it faces the way the leader's last step went
(north, east, south or west), so turning the leader around reverses the order.
Hex maps keep the grid north-up. When a wall is in the way they walk round it
(the search covers the whole scene) to the nearest square they can reach, so
nobody gets stranded behind a door the leader went through. Nothing follows
during combat, and the status line says so. The pin button beside the grid is
**Place / Recall**, which works from the party's token on the level you are
viewing and is greyed out, with the reason as its tooltip, when there is none
there (a token on another floor does not count). If two browser tabs are both the active GM (plain http over
a LAN, where the browser has no tab locks), each runs the follower pass and
every move is sent twice; the end positions are the same, only the animation
and traffic double.
Mounts never take a slot or follow the leader (nobody takes a mount into a
dungeon); they stay on the roster under Mounts and still eat at camp. An older
world's saved include-mounts choice is ignored.

A party with no members shows an outlined drop zone on the Members tab and a
hint under the grid: drag characters from the Actors directory onto either one
to add them.

**Place/Recall** and the Party token's **Import/Export Members** HUD entry call
the same service. Export releases linked member tokens around the Party; Import
gathers eligible linked copies on that scene regardless of distance. Other
scenes/unlinked tokens stay untouched. The Party token remains selectable.
Existing token IDs/configurations are reused; repeat Export makes no duplicates.

**Place** lets you choose where each member goes. Press it with the party out of
the way (not already placed) and the running message names each member in turn:
click the map where that member should stand and the token lands on that square.
Escape stops, and the members you already picked stay where you put them. A
member who is already on the scene is left where they are and joins the march,
so Place never drags a hand-placed token away. **Shift-click** Place for the old
automatic placement round the party token. With the party out, the same button
is **Recall**.

Automatic placement (Shift-click, and the party token's HUD entry) puts each member in the grid slot around the party token, using
Foundry's own wall test (a clear line from the party token to the slot, inside
the scene), then the nearest such square, then stacking if cramped. A member
with no square at all is named and left packed. Native leader
movement drives ordered follower movement, never direct teleportation through
walls. There is nothing to pause or resume: a follower that cannot step is
skipped, a leader teleport is not followed, and reloading or changing scene
changes nothing. Combat blocks deploy, gather and following. Owner token actions use the authenticated GM relay without
an approval dialog; if no GM is connected they stop and say so.

On dungeon scenes the Party mirrors a current valid shared/member light without
another fuel consumer; an extinguished token does not revive its prototype's
light. On hex scenes token light is suppressed without rewriting stored vision.
Deployed Party movement does not also trigger aggregate travel/encounters.

## Quests, items and activities

The window displays party-assigned and member-personal [quests](Quest-Log.md),
filtered by ordinary permissions.

**Items** is the actual embedded Party inventory, with a column on its right:
the **Treasury** (gp, sp and cp, which a manager edits) and **Gems**, the
Party's items of the Shadowdark system's Gem type. A gem is worth its cost
(`system.cost`, as in the system's Gem Bag); the box lists each gem's quantity
and value and the total, quantity times value. Gems are kept out of the item list
and take no Party slots, as in the system. Quantity buttons and **New Item** are
a manager's. Any owner of the party can **Give** an item or gem to a character,
its whole stack, or delete it; a player's Give is carried out by the GM's tab, so
it works for characters that player does not own and needs a GM online. This
feature does not add a trade/container transfer subsystem.
Under the list, each party mount has its own box: its rider, its load against its
gear slots (a rider and the rider's gear take 10, as in Cursed Scroll 2) and the
gear it carries. Mount cards on **Members** show the rider and the load too, to
every member, without the mount's own sheet being opened to them.

The party's slots come from the **Party stash** setting. With *Free allowance*
(the default) the party has its own 10. With *Donated by members* the capacity is
what members reserve in the **Party stash** box on the Items tab: a character's
share is a locked *Party stash* item on their own sheet, so it takes their slots,
and a mount's share comes out of its free gear room. A donation that would leave
the party carrying more than it has is refused.
The **Travel** tab holds [Camping](Camping.md) and the **Carousing** tab holds
[Carousing](Carousing.md), each with its controls in the sheet: select each PC's
task and ability, confirm their choices, then lock and roll. Results and
food/fuel decisions stay in the same tab; the `camping.open` / `carousing.open`
API opens the sheet on the matching tab rather than opening another window.
The **Quests** tab uses the existing Quest Log's status tabs, steps and
rewards, scoped to this Party and its PCs. GMs create/edit quests and confirm
payouts inline; players retain the normal read-only quest permissions. New quests
remain Hidden until the GM changes their status. **Description** edits and saves
Party notes inline, with a cancel option. On the Quests tab a player, even one who
only observes the party, can switch the status tabs and, on an Available quest,
press **Accept quest**; the GM sees a prompt (default button **Not now**) and
approves it or says not yet.
Selected-party XP, encounters and travel use this roster rather than guessing
the first Party or auto-enrolling all world PCs.

See [Hex Maps](Hex-Maps.md#standing-on-its-own-optional-extras-seams) for optional
Extras ownership guards and the retained map-authoring integration.
