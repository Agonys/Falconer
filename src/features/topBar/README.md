# Top bar

## What the player gets

Settings → Top bar shows or hides, in every game view: the logo, Huntera Coins, Store, NPC Shop,
Auction, Discord, Twitch, Float, Invite, Ranking and Players online. Defaults as in Multiview
(the logo, the coins, Discord and Float hidden), except Twitch, shown.

- **Hiding:** one class per item on `<html>` (`falconer-hide-<id>`) and a `display: none` rule by
  selector (`topBarSelectors.ts`): whatever the game renders follows.
- **NPC Shop and Auction:** copies of the game's Store button, put after it (without its glow,
  the picture's hue turned). A click calls the game's own `selectTradeTab('npc' | 'auction')`,
  which sends one message only when that tab isn't loaded yet. Multiview clicked the Store first
  and switched the tab after, two messages for one click: not allowed here.
- **The game's state** (`src/page/game/GameStateHook.ts`): its class is found by its methods
  (`dispatch`, `configureQuickSellItem`, `selectTradeTab`), and its `dispatch`, run for every
  server message, gives the live instance. The two buttons stay hidden until it is found.

## Where the code is

`src/features/topBar/page/` (the game page's side):

- `page/TopBarController.ts`: After the Store button, in this order.
- `page/getTopBarStyles.ts`: On `<html>` while an item is hidden.
- `page/topBarSelectors.ts`: Where each Top bar item is in the game's page (the NPC Shop and Auction buttons are ours).

Outside this folder (files that belong to it or name it; its setting, if any, is in `AppSettings` and `sanitizeAppSettings`):

- `src/main/settings/isAppSettings.ts`
- `src/main/settings/sanitizeAppSettings.ts`
- `src/renderer/src/App.svelte`
- `src/renderer/src/overlay/SettingsDialog.svelte`
- `src/renderer/src/overlay/settings/TopBarSettingsPage.svelte`
- `src/shared/settings/AppSettings.ts`

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `TopBarController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/PageSettings`
- `@page/dom/DomObserver`
- `@page/dom/addStyles`
- `@page/game/GameStateHook`
- `@shared/settings/topBarItems`
