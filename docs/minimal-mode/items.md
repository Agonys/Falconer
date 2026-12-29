# Items: Dispatch loot, the depot, menus and dragging

What the clicks on carried items do in minimal mode. The windows they are shown in are the
[Character screen](character.md)'s.

## Dispatch loot

**Dispatch loot** (`DispatchDialog.svelte`, opened from Equipment and from the
[Map](map.md); over the pane only), as the game's window, read from its code:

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

## Depot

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

## Account chest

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

## Tooltips

Item tooltips say "Imbuement material" (`imbuement-materials`) or, else, "Creature product"
(`market-items`, category 24), as the game's do. Its "Addon material" (a list in its code) isn't
read, so one of those in category 24 is called a creature product.

## A click on a carried item

**A click on a carried item** with the depot closed puts it on (one `equip-item`, only for one that
has a slot); a training weapon is used to train instead ([Training](daily-reward.md#training)). A worn item does
nothing on a click; its menu takes it off.

## An item's menu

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
- A choice that does something closes the menu at once, without waiting for the game's answer. What
  only changes the menu leaves it open: "Own…" (its price field, which closes it on save),
  "Destroy…" and "Keep it".
- The menu closes when the item isn't at its place any more. Main looks again before sending
  (`core/inventory/createItemMessage`): same place, same `uid` and, to destroy, the same count.
- A click outside only closes it; so do Escape and leaving the window. It stays within the pane.
- A worn ring's `itemId` is its worn look (`equippedItemId`): messages, prices and lists go by
  `kindId`.
- "Imbue" opens the [imbuement shrine](imbuement-shrine.md); it sends `imbuement-open` only.
- **Left out:** "View on auction", "Open" and "Use" (`open-item`, on a few items; what they give is shown in a window of the game's).

## Dragging an item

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
