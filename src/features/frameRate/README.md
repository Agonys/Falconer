# Frame rate

## What the player gets

Each game view draws 60 times a second, even when small. Every frame costs CPU, GPU and memory.

- **The limit** is Phaser's own: `game.loop.setFPSLimit(n)`. "Game" puts back the limit the game
  had (remembered per loop), not 0, which would mean as often as the screen refreshes. Set again
  for a new scene, and only when it differs, because it restarts the loop.
- **The counter** counts the game's real frames by wrapping `loop.callback` (the game's step).
  Phaser's `actualFps` counts every screen refresh, also the ones its limit skips.
- **In the tiles the counter is drawn 3 times bigger** (`transform: scale(3)` from its corner).
  There the page is zoomed out to 0.5, which would leave it at half size. The page can't tell
  that zoom from its own screen scale, so main sends it (`falconerPage.applyZoom`, on every load
  and on every change), and anything zoomed out below 1 counts.

## Where the code is

`src/features/frameRate/page/` (the game page's side):

- `page/FrameRateController.ts`: On the counter while the page is zoomed out (the tiles): drawn bigger, to stay readable.
- `page/getFrameRateStyles.ts`: The counter, in the bottom left corner of the game view, above everything.

Outside this folder (files that belong to it or name it; its setting, if any, is in `AppSettings` and `sanitizeAppSettings`):

- `src/main/settings/isAppSettings.ts`
- `src/main/settings/sanitizeAppSettings.ts`
- `src/renderer/src/overlay/settings/GameViewSettingsPage.svelte`
- `src/shared/settings/AppSettings.ts`

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `FrameRateController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/PageSettings`
- `@page/PageZoom`
- `@page/dom/addStyles`
- `@page/game/GameScene`
- `@page/game/GameSceneHook`
