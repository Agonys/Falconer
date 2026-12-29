# Minimal mode, as built

How minimal mode works now (steps F2, F4, F5, G3 and G4 grew into it). The decisions behind it
are in [sessions-and-modes.md](sessions-and-modes.md).

## Our own socket

The tile's mode button connects the slot's character (`own/OwnConnections`, one `OwnConnection` and socket per slot). It
finds the character in that slot's account, asks for a ticket through the slot's page
(`createSiteAccess`: the page's own `fetch`, with the `x-device-fp` it last sent), or without it
when it's closed ("Reconnect without the page" below), then
`OwnSocket` (`src/core/connection`) sends `authenticate` and a `ping` every 5 s (`t` counts from
the socket's start, as the page's `performance.now()` counts from its loading). With
3 pings in a row unanswered, the next ping's turn (15–20 s after the network went) closes the
socket without waiting for the close handshake, which a dead network can't finish: the tile says
Disconnected, with Reconnect. No
`client-ready`: after a login the page sent it only some 155 s later (when it first drew the map,
it seems), so staying in the game doesn't need it. The socket's messages go to the recorder as
`own <character>`.

Our socket feeds its own `GameSession` with the same handlers (`CharacterReporter`, shared with
the page's tap), so the slot's tile keeps following the character, and hunt returns still
notify, while the page shows "taken over". The tile takes our socket's character over the page's
while ours is in. Until it's in the game the tile shows the socket's state (asking for a ticket,
connecting, played elsewhere, couldn't connect), and a Reconnect button once it's closed.

A connection that closes, or is replaced by a newer one in its slot, takes with it everything it
told the window (the views of `own/ConnectionViews`, the one table that builds them); only the hunt
catalog is kept. A replaced socket is not listened to while it closes. A click then, or after switching back,
changes nothing and tells the window nothing (`OwnConnections.playing`); only `cyclopedia-request`
still goes out while switched back.

Each screen is told on its own: one that throws is logged as `view <name>: handling failed` and the
others still are, in regular mode too.

## Starting without the game

A signed-in slot on the character list starts minimal mode from its tile, without `/game` loading
([sessions-and-modes.md](sessions-and-modes.md), "Minimal mode straight from the character list").
The same switch while the page is still entering the game cancels that entry first, and a site
check (Turnstile) or a missing fingerprint shows the site's page instead of failing.

## Switching back, and the page

Switching back to regular keeps our socket until the player enters again in the page: that
takeover (4000–4002) is expected and logged as such, and switching to minimal again before it
keeps the same socket.

The switch to minimal opens the character's screens on their main pages (`resetScreenPages`): the
Adventures, Hunt and Bestiary sub-tabs, open hunts and bosses, searches, scroll spots and the map's
camera are as at the app's start. Which screen shows, and the Character screen's closed windows, stay.

Once our socket has the character in the game, the slot's page is closed entirely (the window
stops listing it, `gameViewAreas`), freeing all its memory, and it stays closed after the socket
closes. Main says when it's needed (`needsPage` in the connection's status), and it opens again on
the character list: Reconnect got no ticket without it, or the character switched back to regular
(the player clicks Play there). Decided with the user
(2026-12-15): always, no "Keep warm" setting.

## Back and Forward

The mouse's side buttons step through what the focused character looked at: screens, and the pages
inside them (a hunt's details and Analysis, the Bosses page and a boss,
Bestiary or Bosstiary and a monster), jumps by link included (`src/renderer/src/navigation/`).

- The history is per character, for this run, and starts over when the character switches to
  minimal mode. Every change of place is recorded as it happens, so a new link needs nothing.
- A step sends at most what a click to that page does: one message, or none. It never repeats or
  undoes an action.
- With the depot or Dispatch open, Back closes it and goes nowhere. Popups are no step, but the [imbuement shrine](#the-imbuement-shrine) is.
- A new screen with pages of its own needs them in `readScreenLocation` and `showScreenLocation`.

## A window that loads again

Main keeps the sockets when the window reloads (in development, on a file change). The window puts
each slot main still has in minimal mode back into it (`isMinimal` in the connection's status,
false from a switch back to regular). Without that it showed those slots in regular mode, on the
site's character list, and the next mode switch closed the page under its own ticket request.

## Reconnect without the page

With the page closed, one click on Reconnect asks for the ticket from main (`askSiteWithoutPage`,
through `SiteAccess.callApiWithoutPage`): the slot's partition with its own cookie, and the
`x-device-fp`, user agent and character ids its page gave earlier in this run. A page that is open
is always asked instead.

The same click falls back to the page (opened again, waited for) when there is no fingerprint or
a refusal, the site's check (Turnstile) included. Two refusals don't open it, because the page
would only be told the same: a rate limit (429), and a session still being saved after 10 s of
asking. With no answer at all (a network error, or nothing in 10 s) the page stays closed and the
connection fails with Reconnect: it couldn't load either, and would put the character back in
regular mode. If the game closes the socket before the character is in, the next click asks
through the page (not when the network went silent).

The log says which way was used: `…'s page is closed, asking for a ticket without it`, then
`ticket from slot-N without its page`, or `no ticket without the page (<why>), opening it again`
and `ticket from slot-N through its page`.

Not checked in the game yet: that the site gives a ticket to a request its page didn't make.

## Moving to another world

An invitation from a character on another world comes as `transfer-offer { fromName }`, not
`party-invited`. Its card (Accept, Decline) sends one `transfer-respond { fromName, accept }`.
After a yes the server says `transfer-begin` (usually twice) and closes the socket;
`OwnConnections` then connects once by itself, 2.5 s later as the game's page does: a new ticket,
`authenticate`, nothing more. The server puts the character in the party. It does the same for any
`transfer-begin`, which in one recording reached all four characters with no offer. Not when the
close says another login took the character, or once the player switched back to regular.

The game's "Join and accept all" is left out: it sends a `party-follow-leader` by itself after the
move, which no click of ours would stand for.

## Twitch

The stamina bonus works in minimal mode too: each character has its own Twitch player and sends
`twitch-watching` ([the Twitch README](../src/features/twitchPlayer/README.md), "Minimal mode").

## The daily reward

After the server's daily reset (4 AM CEST) the game offers a training weapon: `daily-reward-offer`
(`choices`: `itemId`, `name`, `recommended`) comes right after `welcome` on **every** entry until
it is claimed (recorded 2026-12-24: the offer reached the page, then came again on our own socket
for the same unclaimed character; none for one already claimed). So nothing has to be kept across a
switch of mode or a reconnect.

While a slot's socket has an offer, its pane shows the popup over any screen
(`shell/panes/DailyRewardDialog.svelte`): a tile per choice, the recommended ones "your vocation".
"Claim reward" sends one `claim-daily-reward` (`itemId`), only for an offered choice, and no other
for 5 s unless the game answers (`CLAIM_WAIT_MS`); `daily-reward-claimed` closes it, wherever it
was claimed. "Maybe later", the cross, Escape and a click outside put it off until minimal mode is opened again (or
Reconnect). Until then a "Daily reward pending" button has its own row at the top of the pane, over
every screen (`shell/panes/DailyRewardButton.svelte`): it reopens the popup and sends nothing. The
offer is forgotten when the socket closes. Not seen: what the game answers to a
claim it refuses.

The notification ("Daily reward", Settings → Notifications) comes from either mode's socket, once
a day for each character per run of the app (`main/notifications/DailyRewardNotices.ts`), since the
offer repeats on every entry. Its body ends with the time it was raised. Off by default; installs
from before that keep it on unless turned off (`SETTINGS_MIGRATIONS` for a settings.json,
`stores/writeFirstSettings` for a player who had none: workspace.json shows the app ran before).

## Training

A training weapon (`usable`, `trains` in the inventory messages; no equipment slot) is used by a
left click on it in the backpack or satchel (not with the depot open, where the click stores it),
or from
its menu on the Character screen: "Use: train <skill>", the game's Training tab's "Use exercise
weapon". It is one `equip-item` from the backpack or satchel (recorded: `training-update` follows
within 0.3 s; the server walks the character to the dummy, no `walk` is sent). Offered only in town
(`core/training/isInTown`), as the game's Training tab is, so it never ends a hunt, and not with the
depot open, where `equip-item` stores the item. While training, the menu says it replaces it. The
game shows no warning about the party, and neither do we.

While a slot's socket is in the game and training, a row at the top of its pane, over every screen
(`shell/panes/TrainingPanel.svelte`), has the skill, a bar, "17% · next in ~2h 58m" and "Cancel"
(one `leave-training`; disabled for 5 s). It follows `training-update` (`active`, `skill`, `etaMs`),
which also comes on entry, so training started in the game's page shows too. The percent is
`player-stats`' `skillProgress` over `skillProgressNeeded` (`magicProgress` for magic level), rounded
down. Online training (without a weapon) and the offline skill aren't offered; started in the page,
online training shows in the same panel. Not checked in the game yet.

## Changing character and logging out

Under the Character overview window's picture (`CharacterSwitcher`): a list of the account's other
characters and a red **Log out** button. Both only ask; `LeaveCharacterDialog`, over that pane,
warns, and nothing is sent until the player confirms.

- **The names** are the ones the site's page listed (`slot.characterNames`), kept after minimal mode
  closed the page. Without a second one there is no list.
- **Switching** is a plain connect with the other character (one ticket, then `authenticate`), as
  the site's own character list does: the server logs the previous one off. The slot's screen
  stays; the screens' pages start over. It is always warned about, since the party may be sent to
  town. It works while disconnected too.
- **Log out** sends one `logout { keepHunting, keepTraining }` on our socket, then closes it, as the
  site's `leaveGame` does. The choices are the site's "Leave the game?" ones (`listLogoutChoices`):
  hunting, keep it (Premium) or end it; at a dummy with an exercise weapon, keep training
  (Premium) or stop; in a boss room or anywhere else, one button. Only while in the game.
- After it the slot has no character: the pane shows the site's page on its character list, and the
  tile its picker and minimal mode button.

From the site's code and recordings (2026-12-26). Not checked in the game.

## While a character loads

The Adventures (Hunts), Character and Map screens show one shared panel (`screens/loading/`), centred, until our
socket is in the game and has said how the character is: the connection's real step (finding the
character, ticket, connecting, authenticating, loading), with a spinner. A failed, closed or
missing connection stops the spinner and shows why, with Reconnect (the click is the only way
it connects again). Once in, the Hunt list and the Map use the same panel for what they still lack.
So a closed connection shows the panel even where data is kept (the hunt list).

## The Character screen

The Character screen (minimal mode only, `screens/character/`) is what a character shows on
entering minimal mode. Buttons at the top open and close six windows (panels on the page, one
component each, listed in `characterWindows.ts`): Character overview, Prey, Equipment,
Expeditions (guild only), Imbuements and Bestiary. All are open at first; what's closed is kept per
character in memory only (`stores/characterWindows`). Display only: it sends a game message only on a
click: the Bestiary's `cyclopedia-request`, `twitch-open`, `twitch-broadcast`, "Dispatch loot", an item's menu,
an item dropped and the depot's buttons (below).

The Twitch button in Character overview's title bar is the character's own Twitch player
([README](../src/features/twitchPlayer/README.md#minimal-mode)); closing that window takes it away
until it is opened again.

The button in Equipment's title bar puts the satchel and backpack beside the equipment instead of
under it (`isEquipmentSideBySide` in `workspace.json`, one for all characters); beside it the bags
have as many cells in a row as the window leaves them.

The satchel's and backpack's item pictures are still (the first frame): hundreds of animated ones
dropped the frame rate. Worn items, and pictures elsewhere (the depot window's bags too), animate.

**Dispatch loot** (`DispatchDialog.svelte`, opened from Equipment and from the
[Map](#the-map-screen); over the pane only), as the game's window, read from its code:

- Lists each kind in the backpack (not the satchel or worn; no coins). Locked, bound, imbued and
  tiered copies aren't sold or given to the guild; imbued ones aren't stored either
  (`shared/dispatchLoot/`). Total: the marked items; gold: the sold ones at the NPC price.
- A mark is kept by the server: each click sends one `quick-sell-configure`; the game answers
  `quick-sell-update`. Nothing is marked by us.
- "Dispatch": `shop-quick-sell` in the city (no cooldown), `hunt-quick-sell` in a hunt or boss
  run, nothing elsewhere. The cooldown is `hunt-quick-sell-state`'s `remainingMs`.
- Auto dispatch is the server's (`hunt-sell-rules`, Premium, in a hunt): a switch sends one
  `set-hunt-sell-rules`. Before it sells, the state carries `previewMs`; the window then offers
  "Skip this one" (`hunt-sell-skip`). The game opens its window by itself then; we don't.
- The window is as tall as its items, up to half the pane; past that the list scrolls. The list
  is never under five rows, so on a short pane the window takes more than half. A pane too short
  even for that: the window fills it and scrolls whole, title and buttons with it.
- A click on the pane outside the window closes it, as Close does (Escape too), and sends nothing. A
  press that starts inside the window and ends outside doesn't close it.

**Depot** (`depot/DepotDialog.svelte`, the button beside "Dispatch loot"; over the pane only),
laid out as the game's depot, read from its code and checked against recordings (2026-12-22):

- The button sends one `depot-open`, in the city only (the game hides its own anywhere else). The
  server answers `depot-update` (all the slots, the category order, the sort's wait), and again
  after each change while it is open. ×, Escape and a click outside send one `depot-close`.
- Main keeps whether it is open (`SessionState.depot`), so it is still there after a visit to
  another screen; a `depot-update` for a closed one is ignored. Leaving the city or the socket
  closes it.
- Two tabs, Storage and Account chest (below), and the satchel and backpack beside them (below
  them in a narrow pane).
- Storage has the category filters (All, then the sort's categories with their icons), a search
  (by name) and its grid. Filter and search are ours alone (nothing sent), work over the depot,
  satchel and backpack together, and hide empty cells while on. What is in which category is the
  game's rule: by `slot`, potions and ammunition also by its lists of ids (`matchesCategory`),
  creature products by `market-items`.
- Drags and the item's menu are the equipment's (`ItemBoard.svelte`), with the game's differences:
  a place in the depot is sent with the `uid` of what lies there, a stack dragged within the depot
  goes whole without asking.
- The menu adds "Withdraw" (depot) or "Store" (bags). All of it is one `equip-item`, which moves it
  across while the depot is open; part of a stack is one `move-item` onto the same kind, else the
  first free slot (withdrawn to the satchel if its loot goes there). So "Equip" on a bag item is
  a `move-item` to the slot there. A depot item has no "Equip", "Lock sell" or "Destroy".
- A click on an item moves it across, as "Store" and "Withdraw" do (a stack asks how many;
  with Ctrl held it goes whole).
- "Sort" opens the category order, as the game's: dragged, or moved with up and down buttons,
  each with the game's icon (`shared/views/depotSortCategories`). "Apply" sends one
  `sort-depot { categories }`, then waits a minute, as the game's does.
- **Not built:** the game's "n/limit" of kinds.

**Account chest** (the depot window's second tab, `depot/AccountChest.svelte`), shared by the
account's characters; from the game's code and recordings (2026-12-13 and 22). It is reached
through the depot, so in the city only.

- A click on the tab sends one `account-chest { op: "open" }`; the server answers
  `account-chest-update` (gold, `goldPhase`, the opened `slots`, `piles { id, item }`, `busy`),
  and again around each change. While `busy` nothing else is sent. A pile is named by its `id`:
  its item's `uid` changes with every update.
- 40 slots, the first 4 free. Gold capacity, slot prices and expansion prices are no message's:
  they are the game's formulas (`core/depot/accountChestPrices`). The server decides what may go
  in; the game's window refuses nothing itself.
- Every message is `account-chest` with an `op`: `deposit-item { from, count? }` (a click on a
  backpack or satchel item, or a drop on the chest), `withdraw-item { pileId, count?, to? }` (a
  click on a pile, or a drop on a bag, which is `to`), `deposit-gold` and `withdraw-gold
  { amount }`, `unlock-slot { slot }`, `unlock-gold { phase }`. `count` only for a part.
- A stack asks how many, Ctrl moves it whole, as in Storage. Gold is typed and unlocks are
  confirmed in a window of ours; nothing is spent by a key press. Main looks again before
  sending (`core/depot/createAccountChestMessage`).
- Differences from Storage: the server picks the place inside the chest, so piles aren't moved
  among themselves; worn items don't go in; a pile has no right-click menu, as in the game; the
  filters and search aren't there, and the bags beside it show everything.
- The bags' menu stays as on Storage: "Store" puts the item in the depot, as the game's does.

Item tooltips say "Imbuement material" (`imbuement-materials`) or, else, "Creature product"
(`market-items`, category 24), as the game's do. Its "Addon material" (a list in its code) isn't
read, so one of those in category 24 is called a creature product.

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
- A move or resize is saved in `workspace.json` (`characterLayouts`), one layout per column count,
  shared by all characters. "Reset layout" drops the one of the width on screen.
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

**Static layout** (`StaticLayoutToggle.svelte`, beside the window buttons; per character,
`staticLayoutCharacterIds` in `workspace.json`): every window and value keeps its place.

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
item tooltip ([item-tooltip.md](item-tooltip.md)), filled from what the game already said, so
nothing is asked of the game. No imbuement marks on the cells. As in the
game's inventory: a gold square with the tier at the top right, and a thin bar at the bottom for
what's left of a duration, here only once some of it is used (`remainingMs` below `totalMs`), as
last said by the game. Charges have no bar.

**A click on a carried item** with the depot closed puts it on (one `equip-item`, only for one that
has a slot); a training weapon is used to train instead ([Training](#training)). A worn item does
nothing on a click; its menu takes it off.

**An item's menu** (`itemMenu/ItemMenu.svelte`): a right click on an item of the equipment, backpack
or satchel. What each entry sends and when it shows are read from the game's own menu; ours shows the current choices without submenus:

- **This item:** "Equip" (it has a `slot`) or "De-equip" (it's worn), both `equip-item` with its place;
  "Lock sell", `set-sell-lock { uid, locked }`, not in the satchel nor on a bound item.
- **Every item of its kind:** "Auto loot" and "Dispatch to", the loot preset's own two messages;
  "Loot goes to", `set-loot-destination { itemId, destination }` (told by `loot-destinations`,
  absent: the backpack); "Analyzer value", `set-analyzer-value { itemId, mode, value? }`, `value`
  only for an own one. Coins have the last only.
- **Destroy:** `destroy-backpack-item { uid, all }`. A first click asks, a second one, on a button
  that says what and how many, sends it; not within half a second of the first, and the question
  is taken back when the count changes. "All" shows when the bag holds another stack of the kind.
- The menu closes when the item isn't at its place any more. Main looks again before sending
  (`core/inventory/createItemMessage`): same place, same `uid` and, to destroy, the same count.
- A click outside only closes it; so do Escape and leaving the window. It stays within the pane.
- A worn ring's `itemId` is its worn look (`equippedItemId`): messages, prices and lists go by
  `kindId`.
- "Imbue" opens the [imbuement shrine](#the-imbuement-shrine); it sends `imbuement-open` only.
- **Left out:** "View on auction", "Open" and "Use" (`open-item`, on a few items; what they give is shown in a window of the game's).

**Dragging an item** (`itemDrag/`): within a bag, between the bags, to and from the equipment and,
in the depot window, the depot.
One drop, or one Ok, sends at most one `move-item { from, to, count? }`, as the game's page does.

- A stack (`cumulative` or `piles`, more than 1) dropped on a bag asks how many go
  (`MoveAmount.svelte`, instead of the game's "Move all / Move x…"): nothing is sent until Ok (or
  Enter). It starts at all of it. Ctrl held on letting go moves the whole stack without asking.
- All of it goes without a `count`, a part with one, as the game's page sends them.
- Equipping never asks, as in the game: the server takes what fits on (one ring of a pile).
- What the server does (tried in the game, 2026-12-22): the same kind joins; a whole item on
  another one changes places with it within a bag, and is put in before it, the rest moving on,
  from another bag; a part of a stack is put in before it (tried within a bag). A bag grows as it
  fills, so none was ever full. A worn item changes places with one that fits its slot.
- The server answers nothing to an item on a slot that isn't its own (`slot`), a worn one on an
  item that doesn't fit in its stead, or one on its own place. We send nothing then, and the cell
  under the pointer isn't outlined.
- Main looks again before sending (`core/inventory/createMoveMessage`): same item, same count, and
  the same item (or none) where it goes.
- While the window asks, it follows the stack: the amount chosen stays (less only when there is
  less, `countChosen.ts`), all of it stays all of it. It closes when the item isn't at its place
  any more. Something that came to the place it goes to meanwhile is joined, exchanged or moved on as
  above.
- By pointer events, not the browser's drag and drop: during that one the system holds the
  keyboard, and Ctrl may not be told on Wayland. Escape or a right click lets go of the item.

**Imbuements** (`ImbuementsWindow.svelte`): one row per worn item with imbuement slots (its cell,
with the item's tooltip) and, beside it, its slots: an applied imbuement as a badge with the game's
icon, name, power (Basic, Intricate, Powerful) and the hunting time left (red under a fifth of the
whole, as the game marks it), what it gives on hover; an empty one as a dashed square. A faded one
(no time left) is an empty slot. All from the items of `player-inventory` and `inventory-delta`
(`imbuements`): the time left is what the last of those said, the window counts nothing down.
Carried items that aren't worn are not listed. "Imbue" and an empty slot open the
[imbuement shrine](#the-imbuement-shrine).

**Bestiary** (`BestiaryWindow.svelte`): on a hunt, its monsters (`hunt-catalog` and the scenario);
running a hunt route, the [route bestiary](#route-bestiary) under them;
always, up to 10 tracked ones, each with its picture, tier and the progress of the stage its kills
have reached (`bestiaryStage.ts`, counted as the game's own tracker does: the first stage is
`killsRequired` kills, each next one twice as long, and the tier only counts stages unlocked). The
counts, unlocked stages and `killsRequired` come by themselves in `bestiary-progress`, all through
the `sheet` view. While a hunt runs, a monster killed in it also shows about how long until its stage is filled:
the hunt tally's kills of it over the time counted (`estimateFillMs.ts`, after a minute of
counting). **The tracked list is ours**, per character name, in `workspace.json`
(`trackedMonsters`, [stored-data.md](stored-data.md#tracked-monsters)), with favourites (first in the list; the game has none). The game keeps its own
list in `window-layout.windows.bestiary.picks`; we don't read it, and writing it would take a
`set-window-layout`. "Add monster" searches the Cyclopedia's monsters: while the app has none, that
click sends one `cyclopedia-request`, as opening a hunt does. A monster's picture and name, hunting
or tracked, open its details on the Bestiary screen, as on a hunt's
[monster card](#a-hunts-details) (`screens/bestiary/monsterEntryOpener.ts`): at most one
`cyclopedia-request`, and a monster the Cyclopedia lacks has neither as a button. While the app has
no Cyclopedia, both are buttons: the screen waits for the answer, then shows the monster (the list,
if it has no entry).

#### Route bestiary

While a hunt route runs (`hunt-route-run`, sent by itself), a foldable section under the hunt's
monsters (`RouteBestiary.svelte`), as in the game's tracker: the monsters of the route's **other**
hunts, from the next stop on, each once and none of the hunt the character is in
(`main/game/toSheetRouteMonsters.ts`). Every monster of a stop's hunt, whatever the difficulty.
Rows as above without the time left; the header counts those with a stage unlocked. No route: no
section. Folding is kept per character for this run (the game keeps it in its window layout).
Opening the window or the section sends nothing.

## The imbuement shrine

A window of ours over the Character screen (`screens/character/imbuing/`, FAL-151), in the place of
the game's shrine. It opens from "Imbue" on the Imbuements window, a click on an empty slot there,
and "Imbue" in the menu of a worn or carried item with imbuement slots (on its first free slot).
Items: worn, backpack and satchel.

**In the city only**, as in the game, whose page refuses it elsewhere; the server answers nothing
there. Outside it the window says so and nothing is sent.

**Three messages, each only by a click** (`core/imbuing/createImbuementMessage`, which checks the
item is still at its place): `imbuement-open` (opening the window, or coming back to it),
`imbuement-apply { ref, slot, imbuementId, protect, useGoldTokens, durationMultiplier }` and
`imbuement-clear { ref, slot }`. Both of the last ask first, with Cancel focused. "Add hours" is
the same `imbuement-apply` on the filled slot with the imbuement it holds.

- **The steps:** the items and their slots; a slot's imbuements, by tier; the chosen one's bill
  (20, 40 or 60 hours, Materials or Tokens, Protection, success chance, price, and why the button
  is off). A filled slot shows what it holds, with "Add hours" and "Remove".
- **The bill** is the offer times the duration (price, protection, materials and gold tokens), as
  the game's page counts it. "Add hours" offers only what fits under the most a slot holds.
- **What's owned** is `imbuement-shrine`'s `available` (the depot included), moved by what the
  character carries changes while the window is open (`countOwned`). The depot changing alone
  shows with the next shrine message.
- **A material** (click or right click): "Market" opens the Market on it (the gold token: "NPC &
  Valuables"); "Cyclopedia" is disabled. Buying there isn't part of this.
- **The window is a step of Back and Forward:** Back from the Market brings it with the same item,
  slot, imbuement, duration, payment and protection, and asks `imbuement-open` again.
- The answer is `imbuement-shrine` and `imbuement-result` (`state.imbuing`, the `imbuing` view).
  With none in 10 s (`IMBUING_WAIT_MS`) the window stops waiting and offers "Try again". Nothing is
  sent again by itself.

## The Adventures screen

The rail's **Adventures** (view id `hunt`), after the game's Adventures window. Its header
(`AdventureHeader`) stays above what scrolls, with the page tabs in the middle of the pane: **Hunts**
([below](#the-hunt-screen)) and **Bosses**; a narrow pane puts them under the title, and tabs that
don't fit wrap. The chosen page's sub-tabs (`AdventureSubTabs`) are at the top left of the page's
own first row: **List**, **Analysis** and **Route** beside Hunts' search field, **Daily** beside the Bosses'
Bosstiary button. A hunt's or a boss's details have none. A page is one entry of
`adventurePageList`, a sub-tab one of `adventureSubTabs`.

A page tab comes back to what the page showed. Each character keeps its page while the app runs
(`stores/adventurePages`); opening a hunt from elsewhere lands on Hunts. The game's Quests, Arena,
Tower and Training aren't here.

### Bosses

`screens/adventures/BossesView.svelte`, the game's daily bosses: today's boosted boss on top (until
its time ends), then every boss in the game's order with its picture, name, state and open rooms.
The state is Available, "Available again in 13h07" (fought: `locked: "cooldown"`) or Locked (any
other `locked`). Rooms are counted as the game does: those running several bosses in a row are
left out. **Bosstiary** opens the [Bestiary](#the-bestiary-screen)'s Bosstiary (one
`bosstiary-request`). A click on a boss, or the boosted one's "See boss", opens its details
([below](#a-boss-and-its-rooms)). Not here yet: Invasions,
Rewards, itineraries.

- **One `daily-boss-open { bossId: "all" }` for one click:** the Bosses sub-tab, the rail's
  Adventures when that brings up Bosses, or "Load the bosses" (shown when nothing was asked on this
  connection). The answer is `daily-boss-status` and one `daily-boss-rooms` per boss with rooms;
  the latter keep coming as rooms change.
- **`bossId: null` is never sent:** the game sends it on closing its window, and the recordings
  show the room messages stopping after it. Without it they keep coming, so the counts stay
  current when the player comes back to the tab.
- The messages name no boss: `core/bosses/dailyBossName` spells the name from the id, with the few
  it can't spell listed.

#### A boss and its rooms

`BossDetail`: picture, name and state; minimum level and the character's, stamina (10 min for every
boss), daily entry, required kills (each species done or not; Oberon and Scarlett Etzel count one
total, which no message says, so `handlers/dailyBosses.ts` lists them), bosses to defeat first,
key, access, loot (our item tooltip), and the open rooms, updated live (host, vocations, seats,
Join). "Private — by invite only" and "Open a room" stay at the bottom. Opening it sends nothing:
the list's `daily-boss-open` already brings every boss's rooms (the game asks again per boss).

- **One click, one message:** `daily-boss-create { bossId, isPublic }`, `daily-boss-join { roomId,
  bossId }`, `daily-boss-leave`. A room with a password shows a field first, and its Join sends
  `password` too (from the game's code: no recording has one).
- **Blocked as the game does** (`describeRoomBlock`): Open and Join are off out of town, while the
  boss is locked or on cooldown, and with under 10 min of stamina, with the reason at the bottom. A
  full room keeps its Join, as in the game: the server refuses it.
- **Refusals** (`daily-boss-refused`, the game's words in `describeRoomRefusal`) show under the
  rooms until the next Open or Join. Removal by the host is `daily-boss-room { room: null }`, then
  `kicked`.
- **In a room** (`daily-boss-room`), Bosses shows the room ([below](#the-boss-room)); leaving
  comes back to that boss.

#### The boss room

`BossRoom`, from `daily-boss-room` and `daily-boss-chat`. The header has the boss, whose room
and the seats, and beside them (under them in a narrow pane) the ready state: the count, a chip
per member (a check and a solid border when ready, an hourglass and a dashed one when not) and
the empty seats, with Start (filled only when it can be clicked) or Ready and its hint. Under it,
one column has the run and fight bars (disabled: not ours to change yet), Bosstiary stars,
members (vocation, level, lit stars, Ready / Preparing), empty seats and "Invite by name"; the
other public or private with the password, and the room's chat (`components/ChatBox`, the guild
chat's list and field; the last 30 lines, gone with the room). A refusal stays at the bottom. A
main click is one message, built in `core/bosses/createBossRoomMessage`, which sends nothing the
game's window wouldn't offer:

- **Host only:** privacy (`daily-boss-privacy { isPublic }`; in a private room "Save" adds
  `password`, at most 16 characters, empty to remove it), `daily-boss-invite { name }`,
  `daily-boss-kick { characterId }` (no question first, as in the game) and
  `daily-boss-start`. Start reads "Waiting (r/n)" until everyone is ready, and then asks "Start
  the fight?" before it sends ("Start anyway" when a member's `lock` or entry curse says the Start
  would be refused or weakened). Alone, the host can start.
- **Member:** `daily-boss-ready { ready }`.
- **Everyone:** `daily-boss-stars { stars }` (up to the ones unlocked, `daily-boss-status`'s
  `stars`; without that status the dropdown is off), `daily-boss-say { text }` and
  `daily-boss-leave`.
- A run that starts sends `departing: true` (controls off, "The room is leaving") and then no room.
- **Seats:** a daily boss's messages name none: `core/bosses/dailyBossSeats` lists the game's
  exceptions to 4, and `dailyBossRoomSeats` takes a room's `seats` when it says one, else the
  fewest among the bosses it runs in a row.
- **A member who accepts proposals automatically** ("Join and accept all" on a party invitation) is put in
  the leader's room, ready, by the server: nothing is sent, and `daily-boss-room` shows it.

#### Invitation and "Everyone is ready"

Two notices (`shell/notices/BossNotices`, with the hunt and party ones, so on every screen, and
for off-screen minimal characters too). Each click is one `game-views:boss-notice-answer`, at most
one message (`core/bosses/answerBossNotice`); nothing is sent by itself.

- **Boss room invitation** (`daily-boss-invited`): Join sends `daily-boss-join`, Decline only
  drops it (as the game does). It goes once the character is in that room, and after its
  `expiresInMs` (60 s; unlike the game, which keeps it, though the server then refuses the Join).
  A refused Join shows only in Adventures' Bosses.
- **Everyone is ready** (`core/bosses/followStartCall`, the game's rule): the host's, once **every
  seat** is taken and ready in a room seen incomplete before. Start the fight sends
  `daily-boss-start`, Cancel nothing; answered, it comes back only after the room was incomplete
  again. It lists the same warnings as the room's Start. If the room stops being complete first,
  it says who left or is no longer ready. The room's own Start stays as it was.
- The game also plays an alert sound for "Everyone is ready"; we don't.

## The Hunt screen

Adventures' Hunts page, with its three sub-tabs: **List**, **Analysis** ([below](#analysis)) and
**Route** ([below](#route)).

The list (`screens/hunt/list/HuntList.svelte`) is a grid of tiles, one per hunt in the game's order, each with
the name, at most two monsters' outfits from the library (hover names them) and a "+X" for the
rest, then the player's records
(`bests.solo`, and `bests.party` when there is one: XP/h and gp/h, a loss in red). Clicking a
tile opens that hunt's details.

Each tile has a star that marks the hunt as a favourite of the character, or unmarks it. The
favourites are the game's own (`hunt-favorites`, sent by the server, kept per character), so they
match regular mode. One click sends one `set-hunt-favorites` with the whole new list; the game may
not answer it, so main takes the choice as made (`createHuntFavoritesMessage`). The star can't be
clicked until the game said the list (a list built without it would replace the favourites), nor
outside the game. With favourites, the list starts with a **Favourites** section and goes on with
**All hunts**, where each favourite stays in its place, its star filled. The search applies to
both, and so do the filter and sorting; with no favourite matching, the section is gone
(`pickFavouriteHunts`). Analysis has no stars.

In the list view, a button by the search field (`HuntFilterMenu`) opens a menu, its dot and border
showing that something is on. **Filtering**: only hunts with the character's own record.
**Sorting**: the game's order (default), best XP per hour or best profit per hour (`arrangeHunts`);
hunts without a record go last, in the game's order. Both read the records the menu names, solo
(default) or party, since a tile shows both. They add to the search; when the filter alone leaves
nothing, the list says so and offers to clear it. Each character keeps them until its next switch
to minimal (`stores/huntFilters`), and nothing is sent to the game.

Above it, while the character is in a hunt, a bar names it (`CurrentHunt`) and opens its details,
where "Leave hunt" is.

One bar (`HuntToolbar`) holds the List / Analysis sub-tabs and the search field, and stays at the
top while the rest scrolls. The search keeps the hunts whose name, or any monster's name (the ones
behind "+X" too), has what was typed, whatever the case (`filterHunts`), in both views, and says
"No hunts match." when none does. Each character keeps its own query until its next switch to minimal
(`stores/huntSearches`). The map's Space doesn't count while typing there. Ctrl+F (rebindable, shown at the
field's end) focuses it and selects its text ([layout.md](layout.md#search)); Escape clears it, and leaves it once empty. Each view keeps its own scroll: switching
away and back, or coming back from a hunt's details, shows it where it was left.

The data is `hunt-catalog`, which the server sends by itself 1–2.5 s after `authenticate` (seen
in the recordings, on the page's socket and on ours), so the screen asks the game for nothing.
Our socket's list is kept on its connection, also after it closes, and by the window
(`stores/ownViews`), so the screen draws it at once when opened again. `portrait` is the index of the
one monster the game shows as a hunt's face: the tile draws it first.

### Analysis

`screens/hunt/analysis/HuntAnalysis.svelte`, from the same data as the list: only the player's
records, so only hunts with one are ranked. The bar gets a **Solo / Party** switch, which applies
to the rankings, the chart and the selected hunt's records.

- **Rankings** (`HuntRanking`): best profit per hour and best XP per hour, each scrolling on its
  own, a row being the rank (its place among all records, also while searching), the hunt's face
  monster, name and number. Hovering a row marks that hunt in both.
- **Selected hunt** (`HuntSummaryPanel`): the one clicked (until then the most profitable): its
  records, each monster with the XP it gives, the possible loot and "Open details".
- **Chart** (`HuntChart`, plain SVG), under the rankings and as wide as both: XP/h across, gp/h up, one point per hunt. The best 5 of each
  ranking and the selected one are drawn as their monster, the rest as dots.

From 56rem of pane width the selected hunt sits left of the rankings and chart, else under them,
so picking a hunt never moves what was clicked; the rankings stack under 30rem. The rankings have
a fixed height, so searching or switching doesn't move the chart.

Clicking a row or a point selects that hunt and, like opening the details, asks the game for the
Cyclopedia only when none is known (the monsters' XP): at most one `cyclopedia-request` per click.
The details' "All hunts" comes back here. Each character keeps its view, switch and selection while
the app runs (`stores/huntAnalyses`).

### Route

`screens/hunt/route/HuntRoute.svelte`, the game's "Hunt route" tab (FAL-141). The route is the
server's: `hunt-route { stops: [{ huntId, tier }], active }` comes by itself after `authenticate`
(`active`: the running route's stop), `hunt-route-run` while one runs (`run.leader` names whose
route a party member follows). Opening the page sends nothing. A spinner shows until the route, the
laps and the character's views are all in. The table has a row for every monster, so it opens with
the first 20 and adds the rest in batches (`BestiaryTable`); off-screen rows aren't laid out.

- **Layout** (the user's pictures; by the window's width, the nav open): the route is the ten places
  (the first five required, each with its hunt's face, name, difficulty and Remove) and the lap
  times. Cards are as many a row as fit at 8.75rem, five at most.
  - From 1796px (94rem of pane): the route a third, never under four cards, the table beside it;
    the lap times under the cards. Four cards a row, five from 2480px.
  - 1268 to 1795px: the table below; cards and lap times in halves (3 a row, 4 from 1456px).
  - 772 to 1267px: cards in two columns (1–5, 6–10), the lap times in one column beside them.
    Narrower (a small pane), one over the other.
  - The lap times' three parts are one column at every width, in that order.
- **Lap times** (`RouteTimeline`), in three parts; a "loop" is one lap of every stop added up.
  - `RouteSummary`: whether it runs, the loop's time, stops out of 10, and while running the time
    elapsed and left in the loop.
  - `RouteOverview`: a segment a stop, as wide as its share of the loop, the done ones filled and
    the walked one filled to `lapAt`/`lapTotal`.
  - `RouteProgression`: the stops with done, current or pending, picture, share and time; the
    walked one opened with its bar and time elapsed. Its header says elapsed / total of the loop.
    A stop's lap is the one this app measured on its difficulty; unmeasured it shows "—", no loop
    total or share is said, and the segments are equal. The walked lap's elapsed time counts from its
    start (`lapStartedAt`, set when `hunt-route-run` is heard at `lapAt` 2 or less); joined half way
    it is "~" from the measured lap. A party member sees the leader's run, with their own lap
    times. Nothing is sent.
- **The table** (`BestiaryTable`), a row a monster of every hunt: picture,
  name over its hunt (a green dot on the one being hunted), progress ("4 ★ → 5 ★", with the Bestiary's star, the kills
  into that step out of its size as the Character screen's window counts, a bar), **In hunt** and
  **On route**. Under 38rem of its own column the progress goes under the name. A click adds the
  row's hunt at its last open difficulty; the row says why it can't ("Selected" after the monster's name when on the route, closed by the
  operators, or the route is full), those on the route and closed ones grayed. A route hunt is
  counted on its difficulty there. The toolbar's search keeps the hunts matching it.
- **Order**: a button by the search field (`RouteSortMenu`, a `ToolbarMenu` as the list view's filter)
  opens **Sort by**, **Direction** and the **Running route on top** switch, with a dot and border
  when not on Default or the switch is off. Display only, nothing is sent; kept for the whole app
  across restarts (`settings.json`, `routeSort`, not in the Settings window).
  - **Default** (`listBestiaryRows.ts`), one fixed order (Direction is off): by "On route", or
    "In hunt" where that is all a row has, shortest first; rows without a time after, fewest kills
    left first.
  - **Avg. lap**, **In hunt**, **On route**, **Kills to next tier** (left to the next bestiary stage)
    and **Monster name** (A–Z when ascending), by `sortBestiaryRows`: rows without that value go last
    in both directions, and they and equal rows keep the default order.
  - **Running route on top** (on by default, works with every sort, Default too): while the route
    runs (not merely set up), the rows of its hunts come before the others, each group in the chosen
    order, rows without a value last within their group. It goes by the cards, unsaved changes
    included. Only the character's own running route counts, not a leader's that a party member
    follows.
- Kills come in `bestiary-progress`; a monster's `killsRequired` from the Cyclopedia when the app
  has it, else the message's.
- **Avg. lap** is the hunt's measured lap (not the time still needed), on the row's difficulty, which
  it names; "—" where none was measured on it. Under 44rem of table it is a line under the hunt.
- **In hunt** is killing time on that map alone, none shown without data:
  - from **measured laps** where the hunt has some on the row's difficulty: kills left ÷ kills a lap, rounded up, times a
    lap's time (said with the laps);
  - else from the kills over the time spent there, after 5 minutes counted (`MIN_RATE_MS`).
- **On route**, for hunts on the route: rounds needed × a round's time, a round being the sum of
  every stop's average lap, and the rounds the kills left ÷ the monster's kills in a round (all
  stops that have it), rounded up. Blank while any stop has no lap on its difficulty. The moves
  between stops aren't measured, so it runs a little short.
- **Laps** (`main/killRates/LapCounter`): only a route tells them: `hunt-route-run`'s `lapAt` of
  `lapTotal`, then `changing`. A lap counts when heard from its start to its end, without a minute
  of silence; `changing` partway round (the route edited) doesn't. A hunt walked outside a route
  has no lap, so only the minutes (also where the laps are of another difficulty). The last 20 weigh most; another difficulty starts afresh.
- **The rate** (`main/killRates/KillRateKeeper`): while hunting, in either mode, the bestiary
  counts that rose over the time heard there (and over each lap), by character, hunt and species,
  in `kill-rates.json`. Past 2 hours in a hunt the older kills weigh less. Read with
  `hunt-rates:view` as Adventures opens and kept (`stores/huntKillRates`), so the Route page is never
  drawn without them; nothing is sent to the game. **It's rough:** solo and party, level, gear and
  bonuses are all one figure, as are difficulties in the minutes; only what this app heard counts.
- **Messages, one a click** (`main/game/hunt/createHuntRouteMessage.ts`): every add, remove or
  difficulty change sends the whole `set-hunt-route { stops }`, taken as made; the server answers
  with `hunt-route`. `start-hunt-route` (both shapes also in recordings); `stop-hunt-route` (from
  the game's code).
- **Start route** is off, saying why, as in the game (`shared/huntEntry/readRouteStartBlock.ts`):
  not premium, under five hunts, a party member, or out of the city and not on one of the route's
  hunts.
- **While it runs** it is edited as in the game: changes stay here until **Save route** (one
  `set-hunt-route`) or Discard, it keeps five hunts at least, and removing the hunt being walked
  says that saving moves the route on. Without changes the button is "Stop route".
  We don't have "Add to route" on a hunt's details.
- **Leave hunt** stands beside those buttons while the character is in a hunt (the same button as
  in the hunt's details, one `leave-hunt`), to get back to town for another route.
- **Order of the stops:** a card is dragged to another place, or moved by the arrow keys while
  focused (`moveStop.ts`), the ones between shifting over, as in the game. While dragging, the
  whole card follows the cursor and the cards show the order a drop would give, with an empty spot
  where the held one lands (`listRoutePlaces.ts`, `RouteSlots.svelte`). The route has no holes, so
  over an empty place the spot is at the end; off the cards the old order is back. One drop or key
  press is one `set-hunt-route`; while running it waits for Save route. The server keeps the hunt being
  walked and answers with its new place, so only what comes after it changes (seen in recordings
  after removals, not after a pure reorder).
- A start has no warnings for blessings or gold, as [Starting a hunt](#starting-a-hunt).

## The Map screen

The Map screen (minimal mode only, `screens/map/`) draws our socket's `WorldMap` (`src/core/map`):
the terrain's walkable and blocked tiles from `scenario-terrain` (sent once per terrain and
connection, before `instance-enter`), the player's floor, the creatures from
`creature-appear/move/health/disappear`, and the party from `party-update`. Stairs, ladders and
holes are yellow, as on the game's minimap: the appearances with automap colour 210, read from the
game's own appearances file at runtime (`readFloorChanges`, in the background about 3 s after the
character is in, so it never delays a connect; the terrain is built again with them when they
arrive, `WorldMap.setFloorChangeIds`; checked against every floor change in
the recordings). Creatures glide on the window's own clock (`CreatureMotions`), since their
batches come late.

The boss of a fight (`daily-boss-fight`'s `creatureId`, until the fight ends, `daily-boss-victory` or
another instance) has a skull on its red square (`drawSkull`, our own shapes) and a health bar above
it, drawn over every creature and also at 100%; both keep a minimum size when zoomed out. The server
sends `daily-boss-fight` only at the fight's start and end, so a socket that joins mid-fight (a mode
switch, a reconnect) is never told. In a `boss-<id>` room it then takes the monster named as the boss
(`dailyBossName`), once it has lost health: at full health the fight may not have begun.

The game's boss bar floats at the top centre of the map (`screens/map/BossPanel`): the name, the time
left and a health bar, only while the boss is fought. A fight joined late has no time left: nothing
says it.

The camera (`MapCamera`) follows the player until the map is dragged by hand; then the view stays
where it was dragged (still showing the player's floor). The **Follow** button, above the zoom
buttons, is lit while
following; clicking it, or pressing Space (rebindable), follows again (clicking it while lit changes nothing). Each character has its own camera (dragged spot, Follow and zoom, `stores/mapCameras`),
kept until the character's next switch to minimal, so it is the same after another screen or character; another terrain
follows the player again. Space counts only for the focused pane's map, not while typing or under
Settings, and it never presses a focused button. Display only: nothing is sent to the game.

**Visibility** (beside the legend) chooses what is shown on top of the map, one choice for the whole
app, kept in `settings.json` (`mapOverlays`, not in the Settings window). A new element is a key in
`shared/settings/mapOverlays.ts` and its drawing in `MapScreen`. It also has **Set up skills…**, the
way to the [skills window](skill-configurator.md) without the dock.

**Dispatch loot** (shown by default) is the Character screen's button and window
([above](#the-character-screen)), in the middle of the map's bottom edge, on top of the skill dock,
or at the bottom when the dock is hidden. It shows once the terrain and the character's sheet are
known.

The **skill dock** (shown by default) is the window's slot bar at the bottom of the map, "Dispatch
loot" above it, Follow and the zoom buttons beside it; a map narrower than 28rem gives it the whole
width, under them. It shows once the terrain and the action bar are known. A spell's picture fills
its slot, with the slot number written over it (FAL-152; runes and potions keep their item's size,
and the skills window is unchanged). A slot whose rule is off
is dimmed, with a gray diagonal stripe across it (the window's bar only dims it). A click on a slot
opens the skills window on it and sends nothing to the game. **Shift + click** on an action turns it
on or off instead, as one `set-action-slot` with the rule otherwise unchanged; on an empty slot, a
locked action or a managed bar it is a plain click. A press that moves 3 px or more does nothing:
the dock doesn't reorder and the map doesn't move. Hovering (or focusing) an action shows a small
tooltip: its name, "Off", its conditions one a line, and which slot goes first when it is blocked
(the window's bar keeps the browser's own). In a very short map the boss bar is drawn over them.

A slot that is cooling down is shaded, as on the game's page: the shade is swept away clockwise
and the time left is written on it (`1.4`, `42`, `4:05`; past an hour `1:30`, h:mm). Using one
action shades every slot of the groups it shares
([skill-configurator.md](skill-configurator.md#cooldowns)). Only the dock shows it, not the skills
window.
A turned-off slot shows no cooldown (decided 2026-12-25; the game's page shades it too).

**Vitals and hunting controls** sit left and right of the skill dock (FAL-144). Where the three
don't fit side by side (a map narrower than 52rem) the two panels share a row under the dock.

- The vitals: health and mana with what a tick gives back (`player-stats`' `healthRegen`,
  `manaRegen`) and the magic shield over the mana, experience into the level, and stamina with a
  gold strip for the free hunt session left (`huntSessionRemainingMs`). The game's "+" (buy
  stamina) is left out.
- The controls: the action set (switching only; saving and clearing are in the
  [skills window](skill-configurator.md#action-sets)), the target, Kite, the stance (Full defense,
  Balanced, Full attack) and the distance: 1 is chasing, 2 to 4 hold that many tiles. Kite works
  only from 2. Names, limits and titles are the game's own, read from its script; the icons are ours.
- A click sends one `battle-settings {settings}`: the settings the game last said, whole, with that
  one thing changed (`createBattleSettings`). Following a member is
  `targetStrategy: "follow-party-member"` with `followPlayerId`. The server sends no
  `battle-settings-update` back, so once sent they are taken as in use, as the game's page does
  (`BattleService`). It answers entry and a switch of action sets with that message.

### A hunt's details

`huntPages.open(characterId, slotId, huntId)` opens them (from a tile, or from Analysis) and `screens/hunt/detail/HuntDetail.svelte` draws them, from the top: a
breadcrumb back to the view it was opened from; the name and description with the records as cards beside them
(`HuntRecordCards`); the difficulties (`DifficultyTabs`: choosing one shows its loot and dims the
monsters it lacks); every monster, under its count and a legend of the resistance colours; and the
hunt's loot preset ([below](#loot-preset)).

A monster is one compact card: its picture, core stats (HP, experience, melee, speed) and
resistances side by side, then its loot table in two columns of rarities (an odd last one takes
the whole width). The picture and the name open the monster's details on the Bestiary screen
(`screens/bestiary/showMonsterEntry.ts`, through `monsterEntryOpener.ts`); a monster with no bestiary entry (no `bestiaryId`, or
one the Cyclopedia lacks) has neither as a button. At most five cards sit in a row, each one column
wide. Resistances are text:
green "+75%" takes 25% of that damage, red "-5%" takes 105%, grey "0%" the normal amount; a button
sorts every card's list (most vulnerable first, as it starts; the game's order; most resisted
first).

A monster's loot is a row of icons per rarity (`LootBands`); hovering or focusing one shows a
tooltip (`LootIcon`) kept inside its pane. A monster's item listed twice is drawn twice, as the
game does. "All hunts" goes back to the list, with its search and scroll, or to Analysis.

All of it is in `hunt-catalog` except the monsters' statistics and drops and the items' stats, which are
in `cyclopedia-catalog` (a monster's `bestiaryId` is its `id` there). Its `elements` are percent
resisted: negative ones are vulnerabilities. The game's page asks for the Cyclopedia
by itself at each entry; our socket doesn't. So the app keeps the one any socket was told (a game
page's too, `main/game/CyclopediaCatalog`), and only when it has none does the click that opens a
hunt send one `cyclopedia-request`. Until the answer, the statistics are dashes, with a line
saying why. The tooltip's prices are `item-values`, sent by the server by itself. A potion's
healing, vocations and level are written in the game's code, not sent: the tooltip lacks them
([item-tooltip.md](item-tooltip.md)).

#### Starting a hunt

Beside the difficulties, one button (`HuntActionButton`): **Start hunt** in the city, **Leave hunt**
in the details of the hunt the character is in, **Change
hunt** for any other while inside one. One click, one message (`createHuntActionMessage`), by the rules of the
game's own button (`shared/huntEntry/readHuntAction`); when it can't be clicked it is off and says
why (a party member, a closed hunt, one already starting, already leaving).

- **Alone** (a party of one too): `start-hunt { huntId, tier }`, answered by `hunt-pending`: the
  character walks to the mystic flame. Then `hunt-pending` null and `instance-enter`.
- **Party leader:** the same with `withTeam: true`. There is no start without the party: the game
  has none. `hunt-team-invited` comes whole at every change; once all accepted, everyone walks,
  and the hunt begins when the last one is at the flame (`hunt-team-invite-cancelled` then only
  means the asking is over). One member who declines cancels it for all.
- **From a hunt to another:** `change-hunt`, for the party too, which is asked first
  (`changing`); then a 5 s `hunt-leave-pending` and the new hunt, without the city.
- **Leaving:** `leave-hunt`, without asking, for anyone, as in the game; a 5 s `hunt-leave-pending`,
  then the city. It is also the only way to another difficulty of the same hunt: the game has no
  change to it. In a party the others follow by their own rule "A party member leaves"
  (`hunt-exit-rules`), which was on in every recording.
- **After a boss (sent by itself, the player asked for it):** `daily-boss-fight { fight: null }`,
  then about 2 s later `daily-boss-victory`. Without `continuesTo` (every recorded one) the server
  holds the room for `closesInMs` (3 min): the game's page shows a victory window whose "Continue" sends
  `leave-hunt`, and each character leaves for itself, to the city at once, with no
  `hunt-leave-pending`. Minimal mode has no such window, so `core/connection/BossLeaving` sends it
  as the victory comes, once per fight. Left alone, the server moves the character to the city when
  `closesInMs` is over (seen live). With `continuesTo` the server moves the character, and
  nothing is sent; nor on a death or a fight that runs out, which have no victory. No recording
  has a victory after a login: a character that was already in a beaten boss's room waits there for the server.
- **Cancel:** `cancel-hunt`, for the walk, the asking and a proposed change. The game has no
  cancel for the 5 s.

The screen stays where it was when the hunt begins. What isn't there yet: the game's warnings
before a start, for blessings that are missing (its page's own, with its `huntConfirm` setting)
and for the "Gold runs out" rule (`hunt-start-warning`: nothing starts, and we show nothing); and
joining a leader who is in the hunt already (`hunt-leader-entered`).

#### Notices

What waits for an answer or is under way is a card at the top right of the character's pane, over
whatever screen is open (`shell/notices/`), until it is over: a **party invitation** (Join,
Join and accept all, Decline: `party-respond`; from another world, Join and Decline: `transfer-respond`,
[Moving to another world](#moving-to-another-world)), the **party's hunt** (who accepted, who is at the flame;
Accept and Decline for a member asked, `hunt-team-respond`; Cancel for the leader), a proposal to
share or stop sharing hunt costs (`party-costs-offered`, `party-costs-respond`), a vote to remove
a member (`party-kick-vote`, `party-kick-respond`), both with the seconds left, the walk, the
countdown, and why a hunt didn't start (`core/hunt/huntRefusals`), in the server's words, until
dismissed.

Every card shows beside the character's name when it was raised (HH:MM, local, 24 h). The time is
taken where the notice is, not in the card, so it survives a screen switch or a window reload: the
hunt cards' in `main/game/hunt/stampHuntNotices` (the same one said again keeps its time), the boss
ones' in `core/bosses`. The system notifications end their body with it
([hunt-return-notifications.md](hunt-return-notifications.md)).

"Join and accept all" is the game's "Accept all": every later proposal of the leader's is accepted unasked.

A minimal character off screen has its cards in the minimal pane nearest to the window's top
right, and on Insight pages all are shown; there a member shows only what it is asked. With only
regular panes on screen they can't be seen: a game page covers the window.

The refusals' texts are from the game's code; in the recordings only the leader's cancel was seen.
`party-costs-offered` and `party-costs-respond` are from the game's code too: no recording has
them.

#### Loot preset

Under the monsters, one row per item of the chosen difficulty, common first
(`hunt/loot/LootPreset.svelte`, also used by Insight's [Loot presets](insight.md#loot-presets); rows
from `shared/dispatchLoot/buildLootPresetRows`), as the game's
"Possible loot", read from its code:

- **Take** (the checkbox): picked up while hunting. The server keeps the items that aren't
  (`auto-loot-update`); a click sends `set-auto-loot` with that **whole** list, so nothing is sent
  and the boxes are off until it came. The server answers nothing: we keep what was sent.
- **Sell, Depot, Guild** (`components/DestinationButtons`, as "Dispatch loot"): one
  `quick-sell-configure` a click; the pressed one, clicked again, is "Don't dispatch". Sell is off
  when `item-values` has no NPC price, Guild when the item isn't in `quick-sell-update`'s
  `guildItemIds`. Not being in a guild doesn't turn it off, as in the game.
- Coins are always picked up and never dispatched.
- **Export / Import**, at the other end of that row: the game's loot code (`shared/lootCode/`),
  so codes go both ways. Export copies the listed items but coins to the clipboard. Import takes a
  pasted code, shows what changes and sends one `import-loot-config` with the listed items that
  are in it.
- A row says "Imbuement material" or "Creature product" under its rarity, and so does its
  tooltip, as an item carried does (`shared/views/findMaterial`, the sheet's two id lists). The
  game's rows don't mark it.
- Above the list, one message a click, for the listed items but coins:
  - **Take all / Take none:** `set-auto-loot`; ids of items not listed stay as they are.
  - **Sell / Depot / Guild all:** `import-loot-config { entries, scope }`, the game's loot-code
    import, with the items that can go there and don't yet, each keeping its pick-up. It changes
    the items in it alone (the game's dialog says so, and no other item changed in the recorded
    imports); the server answers with the new lists.
- A row is one item id. The game's page draws two ids with the same name (music sheets, death
  rings) as one row and marks them all at once; we don't, as that is one message per id.

## The Prey screen

The Prey screen (minimal mode only, `screens/prey/`): the game's three prey slots side by side
(wrapping when narrow), with the prey cards (wildcards / most) and the gold carried above them.
The data is `prey-state` (after `welcome`, after every prey action, and each minute while prey
time runs), the gold `player-inventory` and `inventory-delta`; `OwnConnections` pushes them as
the `prey` view (`stores/ownViews`).

- **Selection:** the nine monsters; the ones in the hunt the character is on now have a gold border
  and a "Hunting" mark (explained on hover), following the hunt as it changes; none in the city, at a
  boss or while the hunt is unknown (the `huntEntry` view's `huntId` in the `hunt-catalog`, matched by name,
  whatever the difficulty, which the game doesn't name for a running hunt). Clicking one is only ours and shows the boost it would get
  (the slot's `bonus`, which comes before the pick). Beside it, badges name the hunts the monster is
  in (from the `hunt-catalog` already told, matched by name; four at most, the last being "+x" with
  the rest on hover; none for a monster in no hunt). "Select" sends one `prey-pick`, "New list"
  one `prey-list-reroll` (free from `freeRerollAt`, else `rerollPrice` gold). While a click is
  unanswered its slot is covered by a spinner and can't be used, and the others' actions are off
  (until the next `prey-state` or a refusal, 5 s at most).
- **Active:** time left and its bar, the monster, the boost and its stars (coloured by level, as
  item rarities). "New list" asks first, since it cancels the prey.
- **Prey time runs only on a hunt** (any scenario but `main-city`): in the recordings it stands
  still in the city and drops 60 s a minute on a hunt. `instance-enter` rebases it
  (`core/prey/rebasePrey.ts`).
- **Locked:** slot 2 without premium, slot 3 without the store's slot; unlocked, they work as
  slot 1.
- **Not ours yet** (shown off): bonus reroll, "Pick any creature", "Auto bonus reroll", "Lock
  prey monster", premium and the store. A slot left in "Pick any creature" (`list-selection`) by
  the game's page says to finish there.
- The boosts are `damage`, `defense`, `experience` and `loot`, described in our own words
  (`describePreyBonus.ts`); another one is shown under the game's name.

## The Bestiary screen

The Bestiary screen (minimal mode only, `screens/bestiary/`), a switch between **Bestiary** and
**Bosstiary**. What each character's screen shows is kept until its next switch to minimal
(`stores/bestiaryPages`). The data comes in the `sheet` view, the monsters' statistics
from the Cyclopedia.

- **Messages, each from one click:** the rail's Bestiary, or a monster's picture or name in a
  hunt's details, sends one `cyclopedia-request`, only while the app has no Cyclopedia; the switch
  to Bosstiary one `bosstiary-request`, each time, since the game never sends the bosses by itself; a
  boss's "Default" one `bosstiary-pattern`, a stage's "Unlock" one `bestiary-unlock` (below). Opened any other way (a reconnect), the screen shows a
  "Load" button instead of asking.
- **Progress:** entries completed and the three bonuses, as `bestiary-progress` says them
  (`completed`, `total`, `bonusPercent`, `damagePercent`, `bossLootPercent`).
- **Tiles:** all the monsters, the nearest to their next stage first (the game's own default order).
  At their left, a menu with the search by name and the categories (`bestiaryClass`) with how many
  monsters each has; under 520 px of pane the categories are a dropdown above the tiles. Menu and
  tiles scroll apart.
- **An entry is counted as the game's Cyclopedia does** (`bestiaryEntry.ts`): always towards the
  stage after the last one unlocked, even with the kills past it (53,172 / 20,000, in green). The
  Character screen's Bestiary window counts as the game's tracker, which goes on to the stage the
  kills have reached, so the two can differ for a stage left locked, as in the game.
- **Details:** the stages up to the fifth, or one past the next to unlock
  (`listBestiaryStages.ts`: every fourth gives damage, the others experience, the fifth boss loot
  too), core stats, damage taken and loot by rarity. Core stats, resistances and its hunting spots
  share a row; the hunts scroll in the row's height, and under 600 px of pane take a row of their
  own. They are the hunts it is in, found as on the Prey screen, each a link to that hunt's
  details on the Hunt screen, which sends nothing.
- **Unlock:** a complete stage's card has a button with its gold cost; one click sends one
  `bestiary-unlock` (`{ monsterId }`, the species key). No price is sent: it is worked out as the
  game's Cyclopedia does (`shared/bestiary/bestiaryUnlockCost.ts`: the stage's kills before it ×
  experience (40 at least) × 0.05, to the nearest 100), which matches the recorded 1,575,000,
  3,150,000 and 1,725,000. It is off while the gold carried is short, saying so (the game's page
  doesn't check; the gold carried is what paid in the recordings), and while an answer waits
  (5 s at most); a double-click's second half is ignored. Main sends nothing for a stage it doesn't
  count as complete and paid for.
- **The answer** is only a `system-message` ("Bestiary stage … unlocked for … gold"): the stage,
  the bonus and the gold paid are taken from it (`handlers/bestiaryUnlock.ts`), as
  `bestiary-progress` and `inventory-delta` only follow with the next kill or loot. Its refusals
  ("still needs … kills", "not enough gold") are read from the game's translations, not from a
  recording, and shown on the card; a refusal not listed shows as "No answer from the game".
- **Track** adds the monster to the Character screen's tracked ones (`trackedMonsters`, ours);
  **View hunts** opens the Hunt screen's list searched for its name. Neither sends anything.
- **Bosstiary:** the three bosses killed most, then the others by kills, each with the kills left
  to its next star. "Default" is how many of its open stars are lit on each run, for better drops;
  the run pays for them (points and gold, `listBossDefaults.ts`, read from the game's code) when it
  starts. The game answers with the whole `bosstiary`; until then (5 s at most) no other choice goes
  out. The game's "Run" and "Boss" action bars (`bosstiary-presets`) aren't here.

## The Social screen

The Social screen (minimal mode only, `screens/social/`): Friends, Ignored and Party cards under
one header with "Referrals" and "Join Discord". The data is `vip-list` (at login, and after every
`vip-add` and `vip-remove`), `vip-status` (one friend came or went) and `ignore-list`; the game calls
friends "VIP". `OwnConnections` pushes them as the `social` view (`stores/ownViews`). Nothing
is asked of the game: both lists come by themselves.

- **Layout:** from 880 px of pane the three side by side (Friends, Ignored, Party); from 560 px
  Friends beside Party over Ignored; under that one column, Friends, Party, Ignored. A card is as
  tall as its content, up to the pane's height, then its list scrolls. The screen is as wide as the
  pane, like the others.
- **Friends:** online first, then offline, each by name; a dot, the name, the class initials and
  the level, and "last seen" for who is offline. What the game leaves out (a level, a class, a
  last-seen time) isn't shown.
- **One message per click:** "Add" sends `vip-add` or `ignore-add` with what's typed (which also
  filters the list), right-click → "Remove" sends `vip-remove` or `ignore-remove`, and the button
  on an online friend's row sends `party-invite-name` (`core/social/createSocialMessage.ts`).
- **A refusal** is the server's `system-message`, shown on the card that was clicked. The lines
  known as refusals are in `core/social/isSocialRefusal.ts`, read from the game's translations;
  only "There is no character named …" is in the recordings. A line not listed there isn't shown.
- **Party:** each member's name, class initials and level, a crown on the leader
  (`party-update`, `main/game/social/toPartyCard.ts`). The leader has "Share hunt costs"
  (`party-costs-offer`; "Stop sharing costs", `party-costs-cancel`, while shared), and on each
  other member promote (`party-pass-leader`) and X (`party-kick`: a vote while the party hunts,
  hidden while one runs). A member has "Accept all leader proposals" / "Stop accepting all"
  (`party-follow-leader`). Both have "Leave party" (`party-leave`), which asks nothing first.
- **Shared costs:** what was spent divided equally, less the player's own, as the game counts it;
  it is what would be paid or received if settled now. While a proposal waits, the card says so.
- **Proposals and votes** to answer are notices (below), so they show on every screen.
- **Join Discord** is the invite the game's own Discord button opens, in the player's browser.
- **Referrals** opens a window over the pane (Close, Escape, a click outside). Unlike the rest of
  the screen it is an HTTP call, not a message: `GET /api/referrals`, asked each time the window
  opens, through the slot's page or, once closed, from main (`main/game/social/askReferrals.ts`). The
  answer is `rate`, `enabled`, `invitedTotal`, `coinsEarned` and `invited` (`name`, null without a
  character yet, and `atMs`), read from the game's code, not from a recording. The link isn't in
  it: the game builds `https://huntera.com.br/?r=<character name, spaces as _>`. The share shown
  is `rate` (10% today), not a number of ours.

## The Guild screen

The Guild screen (minimal mode only, `screens/guild/`): the game's header (name, tier, bonus and
bank gold) with the gold deposit, over four tabs of ours, not the game's seven: Overview,
Expeditions & offerings, Guild chat and Manage. The core is `src/core/guild/`; main pushes one view
per slot as the `guild` view (`main/game/guild/GuildFeed`, `stores/ownViews`).

- **What comes by itself:** `guild-info` (after `welcome`, and again after a change),
  `guild-expeditions`, `guild-member-status`, and `guildBonusPercent` in `player-stats`. Opening
  the screen asks nothing. The first click on Guild chat sends `guild-chat-history`, the first on
  Manage `guild-log` (officers only), and the history's Refresh sends it again.
- **Overview:** members, points, expeditions done, the next member slot, and the members with
  Invite. A right click or the row's button opens a member's menu (`describeMemberMenu.ts`).
  The columns share the width evenly beside the name; a narrow pane drops the last ones.
- **Expeditions & offerings:** one view. The expeditions are the Character screen's, in one card;
  then the altars with their items, perk and rerolls, and the guild products carried, to deposit,
  with the bank's. From 1280 px of content the three stand side by side; from 820 px the
  expeditions lie in a row over the other two; under that, one column. Items use the app's item
  tooltip.
- **Manage:** applications and their rules, rank names, history, and leaving, disbanding or
  claiming the lead. A plain member sees only the last ones.
- **Asked first:** everything that spends gold or items, a kick, handing the guild over, leaving
  and disbanding (the guild's name is typed). The game asks nothing before a kick; we do. A free
  reroll is sent at once, as in the game. A question ignores a confirm in its first 500 ms, so a
  double click never answers it.
- **Ranks:** the game has three, 0 member, 1 vice-leader, 2 leader; the guild only names them.
  `core/guild/guildPermissions.ts` alone says who does what, for the buttons and again before
  sending (`createGuildMessage`, which also checks prices and items against the latest message; if
  they changed, nothing is sent and the screen says so).
  - Anyone: deposits, chat, party invite, leave (a leader disbands instead).
  - Vice-leader and up: invite, applications, history, donated gold, kick a lower rank.
  - Leader: promote, demote, hand over, rank names, the application rules, and whatever the guild
    bank pays (slot, altar, perk, rerolls).
  - Claiming the lead: whom the game names while the leader is away.
- **Read from the game's code, not from a recording:** the messages of invite, kick, ranks,
  applications, slot, altar, perk, claim, leave, disband and saying a line; the look of a lit altar
  and of an application; most history lines and refusals; all a vice-leader sees. Their first use
  in the game is their first test. Recorded: both deposits, an item's reroll, chat, history.
- **In no message, so fixed here as the game has them:** the next slot's price and the tiers
  (`guildGrowth.ts`), the altar's rules and a perk's 72 hours (`altarRules.ts`), the perks' texts
  (`describePerk.ts`), and a member's contribution (expedition points + donated gold / 1000 + bank
  points). If the game changes one, ours is wrong until changed here.
- **Not here:** private messages to a member, the guild list, and invitations, applying or founding
  for a character without a guild; the screen points to the game's own page.

## The Market screen

Minimal mode only (`screens/market/`). The two traders can be traded with (FAL-155); in the auction
house offers can be accepted and created (FAL-166), but not cancelled. Two tabs in
the screen's title row: "NPC & Valuables" (the game's two traders, each in a card of its own, as
they take different currencies) and Auction. Right of them: on Auction, your listings running out
of the limit (once the game said), and your gold.
Inside Auction, [Offers | My listings | History] sits on the line over the content
(`ListingBar`), with the picked item's name on Offers. The game's Store and RMT aren't here.
Reading works in a hunt too.

**Trading with the traders.** A click on a row docks a panel at the bottom of its card
(`TradePanel`): amount (− + Max), total with every currency asked, Confirm and Cancel. As on the
game's page, a purchase starts at 1 and a sale at all that is carried; Max is what the gold or
tokens (and every extra item) pay for, or what the backpack may sell (`findMaxTraded`). Outside
the city Confirm is dead. Confirm sends one message and closes the panel
(`core/market/createTradeMessage`): `shop-buy`, `shop-sell` or `valuables-buy`, each
`{ itemId, amount }`. The first two are in the recordings and the game's script, `valuables-buy`
only in the script. Nothing else sends them. The NPC shop buys from the backpack only (never
locked, bound, imbued or tiered copies); Valuables only sells to the player. The server's answer
line (`system-message`), a refusal included, isn't shown yet: gold and counts are what change.

**Where it was left** is kept per character in `workspace.json` (`marketSpots`): both tabs, the
traders' Buy/Sell and the picked item (Huntera Coins until one is). Search, filters and sort last only while the app runs.

**Favorites** (FAL-166): the star beside the picked item's name keeps the item, all its tiers, or
Huntera Coins in `workspace.json` (`marketFavorites`, by character id). Nothing is sent, and the
list is apart from the one the game's own window keeps.

**Offers** (`AuctionTab`). Left: search, category, "All | Owned | Favorites" and, apart from it, "Buy
offers | Sell offers" (both apply; the chosen one clicked again is off), sort by name or level,
one line per item and tier, under category headings while every category is listed. Right: the
item with its tooltip's numbers as badges in a row or two (`describeCompactStats`; one row in a
short pane, "+n" for those left out), then its buy offers and sell offers, side by side or stacked. A click on someone else's
offer docks a panel at the bottom of its column, "+ Buy order" and "+ Sell" a form for a new one.
**Creating an offer** (FAL-166): "Create offer" sends one `market-create-offer`
(`core/market/createOfferMessage`: `tier` only above 0, `anonymous` only when true) and closes the
form. It is dead outside the city and for what the game wouldn't list (`isOfferAllowed`). The
server's answer (`market-result`) is said over the offers; the lists and counts follow by
themselves. Cancelling an offer isn't built.

**Accepting offers** (FAL-166), as the game does it: the offers of one side are served best price
first, and one confirmation may take several. A click on any row starts the amount at 1 (the
player's rule; the game fills in every offer down to the row), and the rows the amount takes from,
best first, are the lit ones.
"Confirm buy/sell" sends one `market-accept-offer` (`core/market/createAcceptMessage`): the
worst priced offer taken and the amount over all of them. A purchase needs gold for every piece at
that worst price; the difference comes back at once. It is dead outside the city. That the server
fills the better offers first was read in the game's page, not yet seen in a recording.

**It loads by itself** (FAL-150, the player's exception to "one click, one message", for these
reads only; each message is built by `core/market/createMarketMessage`). While the screen is open
and the character is in the game, it asks for what the shown tab lacks
(`screens/market/listMissingMarketActions`), however it got there: the rail, app start, Back and
Forward, reconnect, another character, a tab. A spinner waits for the answer (`MarketLoading`).

- "NPC & Valuables": `shop-open` and `valuables-open`.
- Offers: `market-open` (the list), then, once it is here, `market-browse` for the picked item if
  the offers kept aren't its own. The game's page sends the two in the same order.
- "My listings" and "History": `market-my-offers`, `market-my-history`.

`stores/marketRequests` keeps what is on its way, so nothing is asked twice: no timer or redraw
sends again. An answer, or the connection leaving the game, forgets it. With none in 10 s
(`ANSWER_WAIT_MS`) the spinner gives way to "Try again".

A click still asks anew, also for what is here already:

- the rail's click that opens the screen and a click on a tab: what that tab shows
  (`marketPages.load`); "Auction" clicked while on Offers: `market-open`, the list anew;
- "Refresh" in the Valuables card: `valuables-open`;
- an item, a tier of it or Huntera Coins: `market-browse` (`itemId` null: the coins). A browse
  carries no tier: the answer holds every tier's offers, each with its `tier` (absent: none).
- `market-close` is never sent: leaving the tab is a click that asks for something else.

**What is drawn.** `state.market` (`core/market/Market`, `handlers/market.ts`), told as three
views: `market` (offers, history, coins, gold), `marketCatalog` (the 1,200-odd items of
`market-items`, told again only when they change) and `traders` (both traders' lists, and how
many of each item the backpack may sell: not locked, bound, imbued or tiered).

**Rules the game's page has built in**, copied since no message says them:

- the categories' names, and the item whose picture stands for each
  (`screens/market/marketCategories.ts`);
- a tier row per tier up to 2, 3, 4 or 10 for classification 1 to 4, on weapons, armours,
  helmets and legs (`findMaxTier`);
- a tier nobody trades and the character has none of is dimmed; 300 items are listed at once; a
  search looks in every category; sorting by level is within a category (`listAuctionRows`);
- the traders' categories and the shop's order, by category then price (`listTraderRows`; a
  potion is told by its name);
- a new offer: at most 999,999,999 gold a piece and 10,000 items (10 without premium, which also
  can't list coins); a buy order's gold must cover the fee; none may cross another's offer
  (`tradeRules`). The fee itself comes in `market-enter` (`feePercent`, `feeMinimum`).
