# Hunt loot list

## What the player gets

Settings → Loot → Simpler loot list (`huntLoot/page/HuntLootListController.ts`, setting
`gameViews.huntLootList`, on by default), as Multiview's HuntLootList: a hunt's possible loot
(`.hunt-loot`) made quicker to go through.

- **Rows:** clicking anywhere on a row toggles Take; the checkbox and the Take / Dispatch header
  are hidden. Taken rows have a blue edge on the left, the others are dimmed. Rows the game
  always takes (`.always`) stay as they are.
- **Name and rarity** stack next to the icon.
- **Dispatch:** the dropdown (`select.hunt-loot-dispatch`) hides behind a button per route it
  offers (Sell, Depot, Guild, named as its options). The chosen one again sets it back to Don't
  dispatch. A route the select disables (Guild for items that aren't creature products) is
  disabled, with the option's title.
- **The game's controls stay the source of truth,** hidden: a row clicks the checkbox, a button
  sets the select's value and fires `change`, exactly what the game's own controls do. The game
  also sets them in place (presets, imports) without a DOM change, so the buttons follow on every
  page change and every 0.5 s, writing only what changed.
- All the styles sit under a `falconer-hunt-loot` class on `<html>`: the game redraws the whole
  list after a dispatch change, and rows styled only afterwards fade their blue edge in again.
  For the same reason nothing in the list has a transition.
  Off removes it and the buttons, and the game's list is back.

## Where the code is

`src/features/huntLoot/page/` (the game page's side):

- `page/HuntLootListController.ts`: Clicks that already do their own thing: the dispatch cell, and the Take label (its checkbox).
- `page/getHuntLootListStyles.ts`: As in Multiview's HuntLootList; every rule is under the class on `<html>`, so off undoes it.

Outside this folder (files that belong to it or name it; its setting, if any, is in `AppSettings` and `sanitizeAppSettings`):

- `src/main/settings/isAppSettings.ts`
- `src/main/settings/sanitizeAppSettings.ts`
- `src/renderer/src/overlay/SettingsDialog.svelte`
- `src/renderer/src/overlay/settings/LootSettingsPage.svelte`
- `src/shared/settings/AppSettings.ts`

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `HuntLootListController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/PageSettings`
- `@page/dom/DomObserver`
- `@page/dom/addStyles`
