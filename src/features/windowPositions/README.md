# Window positions

## What the player gets

The game saves where some windows were left (chat, loot, character, friends…), in pixels from the
top left, on the server. About twenty have no saved spot (Party, Blessings, Quick sell, Hunt
report, Minimap, Report…) and open in the game's default place every time. `WindowPositions`
remembers those, and the inventory (`REMEMBERED_WINDOWS`, by class), as Multiview did:

- **The game's own saving is left alone**, except for the inventory: its pixels from the top left
  put a spot near the right edge of a ¼ view in the middle of a full one. Ours places it after the
  game does, so ours wins; the game's stays on the server.
- **Pixels from the nearer edge of the map**, per axis (`{edge: 'start' | 'end', offsetPx}`), so
  a window against the right edge or under the top bar stays there at any size: going from ¼ to
  full (the page's zoom changes too), resizing the app window. It's kept on the page.
- **Saved at the end of a drag on the header**, read after the game's last move; nothing is sent
  to the game.
- **Placed a few times after opening and after the view changes size** (0–600 ms): the game may
  still move a window next to its button, or back to its saved pixels once the map's canvas
  resizes. Picking the window up stops the rest.
- **Shared by every game view**: `window-spots.json` in the data folder, sent to every view when
  one saves. Not on the game's phone layout (≤ 480 px).
- **Settings → Game views → Remember window positions** turns it off; the spots stay.

The windows the game saves itself still go back to its pixels from the top left at another size.

## Where the code is

`src/features/windowPositions/page/` (the game page's side):

- `page/PageWindowSpots.ts`: From the game view's preload (preload/game.ts).
- `page/WindowPositionsController.ts`: After a window opens or the view changes size: the game may still place it once more.
- `page/windowSpot.ts`: Where the window is, from the map's nearer edges.
- `page/windowSpotAxis.ts`: The nearer edge of the map, and how far the window is from it.

Outside this folder (files that belong to it or name it; its setting, if any, is in `AppSettings` and `sanitizeAppSettings`):

- `src/main/game/runPageTweaks.ts`
- `src/main/index.ts`
- `src/main/ipc/listenToGamePages.ts`
- `src/main/stores/createStores.ts`
- `src/main/views/createPageLayers.ts`
- `src/main/windowSpots/SavedWindowSpots.ts`
- `src/main/windowSpots/isWindowSpotSave.ts`
- `src/main/windowSpots/sanitizeWindowSpots.ts`
- `src/preload/game.ts`
- `src/shared/ipc/gamePageChannels.ts`
- `src/shared/windowSpots/WindowSpot.ts`

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `WindowPositionsController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/PageSettings`
- `@page/dom/DomObserver`
- `@page/dom/getMapRect`
- `@page/dom/setStyle`
- `@shared/ipc/gamePageChannels`
- `@shared/windowSpots/WindowSpot`
