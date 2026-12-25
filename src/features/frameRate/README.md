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

- **In minimal mode** the same setting shows the counter in the bottom left corner of every pane
  on screen. There is no game there: it counts the app window's animation frames
  (`requestAnimationFrame`), so a still screen reads the screen's refresh rate, and a busy main
  thread reads less. It is not a count of the Map's redraws, nor of frames that reach the screen.
  It averages 1 second, so one short stutter only lowers the number a little. The number is one
  for the whole window. The frame rate limit doesn't apply here.
- **Off, or with no minimal pane on screen, no loop runs.** On, the loop asks for every frame of
  the screen, so the window never idles.

## Where the code is

`src/features/frameRate/page/` (the game page's side):

- `page/FrameRateController.ts`: On the counter while the page is zoomed out (the tiles): drawn bigger, to stay readable.
- `page/getFrameRateStyles.ts`: The counter, in the bottom left corner of the game view, above everything.

`src/features/frameRate/renderer/` (the app window's side, minimal mode):

- `renderer/FrameRateMeter.svelte.ts`: the one frame loop, running while a counter is shown.
- `renderer/FrameRateCounter.svelte`: the counter of a pane, placed by `ScreenView.svelte`.
- `renderer/ShownFrameRate.svelte.ts`: the setting, as main has it.

Outside this folder (files that belong to it or name it; its setting, if any, is in `AppSettings` and `sanitizeAppSettings`):

- `src/main/settings/isAppSettings.ts`
- `src/main/settings/sanitizeAppSettings.ts`
- `src/renderer/src/overlay/settings/GameViewSettingsPage.svelte`
- `src/shared/settings/AppSettings.ts`

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

`page/index.ts`: `FrameRateController`, started by `src/page/main.ts`.

`renderer/index.ts`: `FrameRateCounter` (`ScreenView.svelte`) and `shownFrameRate`
(`ScreenView.svelte`, followed by `App.svelte`).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/PageSettings`
- `@page/PageZoom`
- `@page/dom/addStyles`
- `@page/game/GameScene`
- `@page/game/GameSceneHook`
- `@renderer/utils/Logger`

## Owns

- Settings: `gameViews.showFrameRate`, `gameViews.frameRateLimit`.
- IPC: `shell:show-frame-rate`, `shell:show-frame-rate-changed`.

## Tests

`tests/features/frameRate/renderer/`: the loop runs only while watched, and the number it reports.
