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

`src/features/windowPositions/`, by part:

- `shared/`: `WindowSpot.ts` (the types `WindowSpot`, `WindowSpots`, `EdgeOffset`, the list
  `REMEMBERED_WINDOWS` and `isRememberedWindow`).
- `main/`: `SavedWindowSpots.ts` (the spots, saved to the file and sent on change),
  `isWindowSpotSave.ts` (checks a save request from a page), `sanitizeWindowSpots.ts` (reads the
  file back).
- `page/` (the game page's side):
  - `PageWindowSpots.ts`: the spots the page holds, and the call that saves one through the
    game view's preload (preload/game.ts).
  - `WindowPositionsController.ts`: after a window opens or the view changes size: the game may
    still place it once more.
  - `windowSpot.ts`: where the window is, from the map's nearer edges.
  - `windowSpotAxis.ts`: the nearer edge of the map, and how far the window is from it.

Tests: `tests/features/windowPositions/<main|page>/`.

Kernel files that stay outside and why: they wire the feature into things every feature shares,
so they belong to no one feature.

- `src/main/index.ts`: creates `SavedWindowSpots` over the store at start-up.
- `src/main/stores/createStores.ts`: one place that creates every file store, including
  `window-spots.json`.
- `src/main/views/createPageLayers.ts`: connects the saved spots to the game views and to the
  page's save requests.
- `src/main/ipc/listenToGamePages.ts`: the listener for the game pages' IPC; it checks the sender
  is a game view, then the request.
- `src/main/game/runPageTweaks.ts`, `src/main/views/GameViews.ts`: send the spots to a page
  (`applyWindowSpots`) along with the other page state.
- `src/preload/game.ts`, `src/shared/ipc/gamePageChannels.ts`: the bridge between page and
  main: one channel contract for all page tweaks.
- `src/page/main.ts`: lists every controller, with the dependencies each takes.

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

- `shared/index.ts`: `WindowSpot`, `WindowSpots`, `EdgeOffset`, `RememberedWindow` (types),
  `REMEMBERED_WINDOWS`, `isRememberedWindow`. Imported by this feature's `main/` and `page/`, and
  by the kernel: `createStores`, `GameViews`, `runPageTweaks`, `src/page/main.ts`,
  `gamePageChannels`.
- `main/index.ts`: `SavedWindowSpots` (and the type `WindowSpotsFile`), `isWindowSpotSave`,
  `sanitizeWindowSpots`. Imported by `src/main/index.ts`, `createPageLayers` (type),
  `createStores` and `listenToGamePages`.
- `page/index.ts`: `WindowPositionsController` and `pageWindowSpots` (the one instance of the
  page's spots). Imported by `src/page/main.ts`.

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/PageSettings` (the `rememberWindowPositions` setting)
- `@page/dom/DomObserver`
- `@page/dom/getMapRect`
- `@page/dom/setStyle`
- `@shared/ipc/gamePageChannels` (`FalconerGameApi`, `WindowSpotSave`; also from `main/`)

Kernel files that import this feature: the ones listed above under "Kernel files that stay
outside". No other feature's port.

## Owns

- IPC channel `game-page:save-window-spot` (`SAVE_WINDOW_SPOT_CHANNEL`, declared in
  `gamePageChannels.ts`): page to main, one spot per drag end.
- File `window-spots.json` in the data folder (`WindowSpots`, one arrangement for every view).
- Setting `rememberWindowPositions` (`AppSettings`, on by default; its sanitiser and the Settings
  page are in the kernel).
- No game message is sent.

## Tests

`tests/features/windowPositions/`: `main/` (saving, request check, file read) and `page/` (the
axis arithmetic). A failure in `main/` means a spot could be lost or a bad request accepted.

## Notes

- `src/shared/ipc/gamePageChannels.ts` imports the feature's `shared` entry. The Biome rule on
  `src/shared/` allows exactly that (`@features/<name>/shared`) and nothing else of a feature.
- Tests of internals (`windowSpotAxis`) import their file directly.
