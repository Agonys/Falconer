# The Character screen

The Character screen (minimal mode only, `screens/character/`) is what a character shows on
entering minimal mode. Buttons at the top open and close six windows (panels on the page, one
component each, listed in `characterWindows.ts`): Character overview, Prey, Equipment,
Expeditions (guild only), Imbuements and Bestiary. All are open at first; what's closed is kept per
character in memory only (`stores/characterWindows`). Display only: it sends a game message only on a
click: the Bestiary's `cyclopedia-request`, `twitch-open`, `twitch-broadcast`, "Dispatch loot", an item's menu,
an item dropped and the depot's buttons ([items](items.md)).

The Twitch button in Character overview's title bar is the character's own Twitch player
([README](../../src/features/twitchPlayer/README.md#minimal-mode)); closing that window takes it away
until it is opened again.

The button in Equipment's title bar puts the satchel and backpack beside the equipment instead of
under it (`isEquipmentSideBySide` in `workspace.json`, one for all characters); beside it the bags
have as many cells in a row as the window leaves them.

The satchel's and backpack's item pictures are still (the first frame): hundreds of animated ones
dropped the frame rate. Worn items, and pictures elsewhere (the depot window's bags too), animate.

**The grid** (`CharacterGrid.svelte`, on [gridstack.js](https://gridstackjs.com)): a window is
dragged by its title and resized by its sides and bottom corners, snapping to cells. It stays
wherever it's put, empty space around it or not; one dropped on another pushes that one down.

- The grid reaches the pane's bottom at least, so a window can be dragged anywhere on screen; the
  pane scrolls only when the windows are taller than it.
- The pane's width picks 24, 48 or 72 columns (from 0, 1050 and 1600 px), so each pane of a split
  layout has its own.
- Pointing at a resizable side or bottom corner fades a thin bar in along it (`app.css`).
- While a window is held, the dashed squares windows snap to show behind them
  (`GridLines.svelte`), and the pointer keeps the move or resize cursor (`heldCursor.ts`).
- A window is never narrower than its `minWidthPx`. It is as high as its content until the player
  drags it lower; past that it scrolls. It can't be made higher than its content.
- Without a saved layout the windows are pulled up into up to three groups side by side, one where they don't
  fit (`arrangeWindows.ts`).
- A move or resize is saved in `workspace.json`, one layout per column count: the character's own,
  or with "Sync layout" on the one all characters share ([below](#sync-layout)).
- The gear at the end of the window buttons opens **Layout settings**
  (`LayoutSettingsDialog.svelte`), over the pane:
  - "Lock" (`isCharacterLayoutLocked` in `workspace.json`, one for all characters): no window is dragged or resized. Windows still open, close and follow their
    content's height, and each column count still shows its own layout.
  - "Reset layout" drops the saved layout of the width on screen. Disabled while locked: it would
    throw away, with no undo, the layout the lock is there to keep.
  - "Sync layout": one layout for all characters, or one each ([below](#sync-layout)).
  - "Static layout": disabled ([below](#static-layout)).
- Nothing is re-arranged while a window is held: the grid growing can bring a scrollbar, and so a
  new width.
- The grid is built at the pane's width, and places again only for a new width or a content's new
  height, looked at in the next frame, never inside a `ResizeObserver`.

**Expeditions** (`ExpeditionsWindow.svelte`): the window and its button show only for a character in
a guild. `guild-info` comes unasked right after `welcome` (`guild: null` without a guild) and
`guild-expeditions` as the guild kills, so nothing is requested. It shows the time until new
assignments and, for each, its name, its monsters, the counter and a bar with the thresholds (25%
pays 1 guild point, 50% 1, 100% 3: the game's own, fixed in `expeditionThresholds.ts`). No message
says which monsters a family counts: main reads that list from the site's scripts once a run
(`core/guild/readExpeditionFamilies.ts`), only for a character in a guild. Their pictures are
those seen on screen, else the hunt catalog's; a monster with neither shows its name.

## Sync layout

Off at first (`isCharacterLayoutSynced`). Layouts are kept by character name, not by slot.

- **On:** every character shows and changes `characterLayouts`. Turning it on asks first, then
  copies the layouts (all column counts) of the character on screen there and drops
  `ownCharacterLayouts`.
- **Off:** a character shows `characterLayouts` until it changes something (a move, a resize, a
  reset); it then gets a copy of its own in `ownCharacterLayouts`. So turning sync off leaves each
  character with the shared layout, to change on its own. A layout saved before this setting
  existed is what every character starts from.
- Sync covers the windows' places and sizes. Which windows are closed stays per character (memory
  only); "Lock" and Equipment's side-by-side stay one for all.
- It doesn't touch static layout, which uses no saved layout.

## Static layout

**Can't be turned on for now** (FAL-170): it is to become a preconfigured layout of ours, and its
switch in Layout settings is disabled. `staticLayoutCharacterIds` in `workspace.json` is still read
and kept, but `workspace.hasStaticLayout` answers no (`IS_STATIC_LAYOUT_AVAILABLE`), so a character
with it saved on shows the grid. The code below stays, unreached:

- `StaticWindows.svelte` draws a fixed template instead of the grid: Overview and Prey, then
  Equipment, then Expeditions, Imbuements and Bestiary. Three columns from 61rem of pane, two from
  45rem (the first beside the other two), else one. No dragging or resizing; the saved grid layout
  is left alone and comes back when it is off.
- Every window but the Overview has a fixed height (`staticHeightPx`) and scrolls past it. A
  closed window, or Expeditions without a guild, leaves its place empty.
- The Overview becomes a value table: all four bars (experience's amounts on their own line), the
  skills by name in two columns, damage, armor and defense as three figures, the other values as
  rows, three Twitch bonus chips (dim when off) and two Twitch rows. An unknown value is "—";
  every line is one line.
- Prey holds three places, Equipment its capacity line and two rows of satchel, Bestiary an area
  for the hunt's monsters ("Not hunting" without one).

## Windows

**Character overview** (`OverviewWindow.svelte`):

- Picture, name, class, level, account (Free, or Premium with its days left from `prey-state`)
  and gold.
- Health, mana, experience into the level and stamina (`buildCharacterBars`), the Twitch bonuses
  on (viewer, broadcast, follower) and the Twitch player with its switch.
- While a magic shield lasts (the game's barrier: `manaShield` in `player-vitals` and
  `player-stats`), stripes over the mana bar as wide as what it still absorbs, at most the mana
  left, its percent on hover.
- The rest of the game's portrait card (`CharacterAttributes.svelte`): skills, damage, armor,
  defense, bestiary damage and forge dust from `player-stats` (`core/messages/readAttributes.ts`);
  the share experience levels (`shareRange`) and the party bonus (`partyShareBonus`, from two
  members on) by the game's own formulas. The card's experience scroll gauge isn't shown.

The picture stands still and faces south; "Walk" animates it, "Mount" (with a mount only) puts it
on the mount. The outfit, addons, colours and mount come from the player's own `creature-appear`
and `creature-outfit`; the items from `player-inventory` and `inventory-delta`. Both, with the
gold and Twitch bonuses, go to the window as the `sheet` view
(`stores/ownViews`, view `sheet`); the rest is the tile's own numbers.
The sheet is large (mostly the inventory), so main builds and compares it at most once every 100 ms
per character (`own/ConnectionViews`), and at once after the player's own click.

The top bar tile and the Overview card of a minimal character show the same outfit in place of the
game page's portrait, still, on foot and framed like it (`core/library/framePortrait.ts`: the game's
square around the head); the vocation's abbreviation while there is none
(`shell/topBar/MinimalPortrait.svelte`).

**In a boss room** (not in the hunt catalog) the tile shows the boss's name and, over it, what the
game's boss bar has: `Boss 62% · 29:12` (`daily-boss-fight`, the health also from the boss's
`creature-health`), `Boss room` while there is no fight, `Boss defeated` after the victory. Before
the fight the name is read from the scenario id (`boss-facelessBane`). Regular slots' tiles too.

**Broadcast switch** (`TwitchBroadcast.svelte`, beside the Twitch player's): "Agree to broadcast
gameplay", for a linked account; unlinked, a "Link Twitch account" button, disabled for now. The
game says which only when asked (`twitch-state` answers `twitch-open`), and nothing is sent by
itself: until then a button "Twitch: show broadcast setting" sends one `twitch-open`. The switch
sends one `twitch-broadcast { on }` and shows what the game answers.

**Prey** (`PreyWindow.svelte`): one entry per unlocked slot (a locked one is left out): an active
prey in a compact entry (small picture, name and time left, boost, a bar of the time left; the
stars on hover), else a dashed box, "No active prey. Click here to
select." A click opens the Prey screen. It reads the same view as that screen.

**Equipment** (`EquipmentWindow.svelte`): 40×40 cells: the equipment
laid out as the game's, free capacity (with a bar of how much is used), satchel and backpack (as wide as the room left), stack
counts. Each item has the
item tooltip ([item-tooltip.md](../item-tooltip.md)), filled from what the game already said, so
nothing is asked of the game. No imbuement marks on the cells. As in the
game's inventory: a gold square with the tier at the top right, and a thin bar at the bottom for
what's left of a duration, here only once some of it is used (`remainingMs` below `totalMs`), as
last said by the game. Charges have no bar.

**Imbuements** (`ImbuementsWindow.svelte`): one row per worn item with imbuement slots (its cell,
with the item's tooltip) and, beside it, its slots: an applied imbuement as a badge with the game's
icon, name, power (Basic, Intricate, Powerful) and the hunting time left (red under a fifth of the
whole, as the game marks it), what it gives on hover; an empty one as a dashed square. A faded one
(no time left) is an empty slot. All from the items of `player-inventory` and `inventory-delta`
(`imbuements`): the time left is what the last of those said, the window counts nothing down.
Carried items that aren't worn are not listed. "Imbue" and an empty slot open the
[imbuement shrine](imbuement-shrine.md).

**Bestiary** (`BestiaryWindow.svelte`): on a hunt, its monsters (`hunt-catalog` and the scenario);
running a hunt route, the [route bestiary](#route-bestiary) under them;
always, up to 10 tracked ones, each with its picture, tier and the progress of the stage its kills
have reached (`bestiaryStage.ts`, counted as the game's own tracker does: the first stage is
`killsRequired` kills, each next one twice as long, and the tier only counts stages unlocked). The
counts, unlocked stages and `killsRequired` come by themselves in `bestiary-progress`, all through
the `sheet` view. While a hunt runs, a monster killed in it also shows about how long until its stage is filled:
the hunt tally's kills of it over the time counted (`estimateFillMs.ts`, after a minute of
counting). **The tracked list is ours**, per character name, in `workspace.json`
(`trackedMonsters`, [stored-data.md](../stored-data.md#tracked-monsters)), with favourites (first in the list; the game has none). The game keeps its own
list in `window-layout.windows.bestiary.picks`; we don't read it, and writing it would take a
`set-window-layout`. "Add monster" searches the Cyclopedia's monsters: while the app has none, that
click sends one `cyclopedia-request`, as opening a hunt does. A monster's picture and name, hunting
or tracked, open its details on the Bestiary screen, as on a hunt's
[monster card](hunt-details.md) (`screens/bestiary/monsterEntryOpener.ts`): at most one
`cyclopedia-request`, and a monster the Cyclopedia lacks has neither as a button. While the app has
no Cyclopedia, both are buttons: the screen waits for the answer, then shows the monster (the list,
if it has no entry).

## Route bestiary

While a hunt route runs (`hunt-route-run`, sent by itself), a foldable section under the hunt's
monsters (`RouteBestiary.svelte`), as in the game's tracker: the monsters of the route's **other**
hunts, from the next stop on, each once and none of the hunt the character is in
(`main/game/toSheetRouteMonsters.ts`). Every monster of a stop's hunt, whatever the difficulty.
Rows as above without the time left; the header counts those with a stage unlocked. No route: no
section. Folding is kept per character for this run (the game keeps it in its window layout).
Opening the window or the section sends nothing.
