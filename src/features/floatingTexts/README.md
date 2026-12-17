# Floating texts

## What the player gets

Damage, healing and experience numbers, spell words and speech are drawn over the map. The game
creates them in `queueMergedFloat` → `showFloatingText` and `showSayById`, and fades them out with
tweens. These three methods are skipped (`GameSceneHook.skipMethods`):

- **When the setting is off.** Only the drawing: the chat and the game's own logs still get
  everything.
- **While the view draws no frames, and for a second after** (`FrameMonitor`, `isCatchingUp`). A
  hidden or covered view gets no animation frames, so the game stops too. The server's events
  keep coming, and when the view draws again the game creates a text for each of them at once:
  hundreds of them, and a jump of several hundred MB of memory. None of them would be seen
  anyway.

`showHitById` isn't skipped: it also plays the hit's effect.

## Where the code is

`src/features/floatingTexts/page/` (the game page's side):

- `page/FloatingTextsController.ts`: Damage, healing and experience numbers; spell words and speech.

Outside this folder (files that belong to it or name it; its setting, if any, is in `AppSettings` and `sanitizeAppSettings`):

- `src/main/settings/isAppSettings.ts`
- `src/main/settings/sanitizeAppSettings.ts`
- `src/page/frames/isCatchingUp.ts`
- `src/renderer/src/overlay/settings/GameViewSettingsPage.svelte`
- `src/shared/settings/AppSettings.ts`

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `FloatingTextsController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/PageSettings`
- `@page/frames/FrameMonitor`
- `@page/game/GameSceneHook`
