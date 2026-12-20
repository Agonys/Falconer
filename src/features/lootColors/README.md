# Loot colours

## What the player gets

Settings → Loot (`lootColors/page/LootColorsController.ts`, rules in
`shared/settings/lootColors.ts`): each inventory slot (backpack, satchel, worn) takes the colour
of the first gold range its item's value is in, as Multiview's PriceHighlights did, but with the
ranges in settings.json for every game view instead of a window in each page. Minimal mode's
Character page colours its equipment and bag cells the same way.

- **Ranges:** a colour, a lower and an upper end, both counted; either may be empty (no limit).
  The first range that matches wins, so their order counts (moved with the arrows). A range with
  no lower end also takes the items without any value. Amounts read as `1500`, `1.5k`, `2kk`, `3m`.
- **The value follows the item's menu → Analyzer value** (the game's `analyzerValues`, `npc` when
  never set): Npc Value is the NPC price (`npcSellPrices`), or the auction price when the NPCs
  don't buy it; Auction Value is the auction price, or the NPC price when it has none; Own value is
  the player's number. A price of 0 counts as none (`shared/lootColors/pickItemValue.ts`).
- **The auction prices** aren't in the game's state: a chunk keeps them in a map filled from
  `item-values`, read through the getter exported next to it, both found by their code's shape
  as in Multiview (`page/game/AuctionPrices.ts`). Not found, Auction Value falls back to NPC.
- The slot's item is the game's own: `inventory()` by the slot's `data-pack`, `data-satchel` or
  `data-equip`. Painted on every page change and every 2 s (prices change without one), writing
  only what changed (a `data-falconer-loot` attribute and a `--falconer-loot-color` property).
- **Codes to share** (Export and Import under the ranges): the ranges, in order, as `F1` and
  base64url of 3 colour bytes and both ends as unsigned LEB128 per range (an end is stored as
  gold + 1, 0 for none), so 3 ranges make about 35 characters (`encodeLootColors`,
  `decodeLootColors`). Export copies it; Import opens a field whose Confirm replaces the ranges
  (Escape or Cancel closes it). A code that doesn't read, or with more than 12 ranges, is
  refused. The switch isn't in the code. Kept small: the Loot page will hold more sections.
- Read only: nothing is sent to the game.

## Where the code is

`src/features/lootColors/page/` (the game page's side):

- `page/LootColorsController.ts`: Prices change without the page changing (a new auction price, a new Analyzer value).
- `page/getLootColorsStyles.ts`: A coloured slot: its border and a soft glow inside, as in Multiview.

Shared with the Character page: `shared/lootColors/pickItemValue.ts` (the value by the item's
Analyzer value choice; none is `npc`) and `shared/lootColors/getLootColorShadow.ts` (the glow).

Minimal mode: `toCharacterSheet` adds each item's `analyzerValue` (from `analyzer-values`) to its
two prices (`item-values`); `ItemCell` takes its colour from `findItemLootColor`, and the ranges
come to the window through the `lootColors` store (`shell:loot-colors`,
`shell:loot-colors-changed`). `analyzer-values` was never recorded (not in the message catalog):
until the game sends it, an item counts at its NPC price.

Outside this folder (files that belong to it or name it; its setting, if any, is in `AppSettings` and `sanitizeAppSettings`):

- `src/main/settings/isAppSettings.ts`
- `src/main/settings/sanitizeAppSettings.ts`
- `src/renderer/src/overlay/SettingsDialog.svelte`
- `src/renderer/src/overlay/settings/GoldInput.svelte`
- `src/renderer/src/overlay/settings/LootSettingsPage.svelte`
- `src/shared/settings/AppSettings.ts`

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `LootColorsController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/PageSettings`
- `@page/dom/DomObserver`
- `@page/dom/addStyles`
- `@page/game/AuctionPrices`
- `@page/game/GameStateHook`
- `@shared/lootColors/getLootColorShadow`
- `@shared/lootColors/pickItemValue`
- `@shared/settings/lootColors`
