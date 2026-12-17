# Lighting

## What the player gets

Below ground and in caves the game covers the map with a dark layer and paints light onto it
(around the character, equipment, creatures, lit items, spell effects). The setting turns all of
it off with the game's own switch, not by skipping its methods:

- The scene reads `devVisualFeatures.lighting` on every frame. When it's false, it hides the
  dark layer and still drops the spell lights that ended. Skipping its lighting method instead
  would leave the last dark layer on screen and let spell lights pile up.
- `devVisualFeatures` is a frozen object the game only replaces in its developer mode. We give
  the scene a copy with `lighting: false`, and put the game's own object back when the setting is
  on again; both are kept per scene, so a new scene starts from what the game gave it.
- Off also saves work: the dark layer is redrawn on every frame a light changes.

## Where the code is

`src/features/lighting/page/` (the game page's side):

- `page/LightingController.ts`: The map's darkness and lights, off by the game's own switch (`devVisualFeatures.lighting`).

Outside this folder (files that belong to it or name it; its setting, if any, is in `AppSettings` and `sanitizeAppSettings`):

- `src/main/settings/isAppSettings.ts`
- `src/main/settings/sanitizeAppSettings.ts`
- `src/page/game/GameScene.ts`
- `src/page/game/hookGameScene.ts`
- `src/renderer/src/overlay/settings/GameViewSettingsPage.svelte`
- `src/shared/settings/AppSettings.ts`

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `LightingController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/Logger`
- `@page/PageSettings`
- `@page/game/GameScene`
- `@page/game/GameSceneHook`
