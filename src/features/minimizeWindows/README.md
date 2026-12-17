# Minimize buttons

## What the player gets

The game minimizes a few windows itself: Hunt Analyzer and Friends with a − button that turns
into ❐ (Expand); Twitch has a − that shrinks it to a mini player, shown only while the video
is on. `MinimizeWindows` puts the same button on the windows that
have none on a desktop (`MINIMIZABLE_WINDOWS`, by class: Chat, Session loot, Party, Minimap,
Twitch and the trackers), as Multiview's CollapsibleWindows did:

- **The game's look:** the same characters, titles and place, first in the header's
  `.window-actions`, so the game's own button styles apply.
- **A minimized window keeps only its header** (`falconer-minimized`, CSS only). A double click on
  the header, off its buttons, does the same. The header still drags it.
- **Kept per slot** in the page's `localStorage` (`falconer:minimized-windows`), so per character
  as in Multiview. Nothing is sent to the game.
- **Not on the game's phone layout** (≤ 480 px), which folds windows its own way.
- **Twitch too**, clipped rather than hidden, so its player keeps its size: it keeps playing (see
  [twitch.md](../twitchPlayer/README.md)). Minimized, the whole window is clipped away and a square button
  with its logo goes last in the game's city actions (`.hud-city-actions`),
  with the game's `hud-city-action` class for its look and height, 1:1; it expands the window.
  Without that row, the window folds to its header (`.twitch-body` at height 0) like the others.
- **Settings → Game views → Minimize buttons** removes the buttons and expands the windows; what
  was minimized comes back when it's turned on again.

## Where the code is

`src/features/minimizeWindows/page/` (the game page's side):

- `page/MinimizeWindowsController.ts`: The game's row of city buttons (Depot, Imbuements…), shown in and out of hunts.
- `page/getMinimizeStyles.ts`: The game's phone layout, which has its own way to fold windows.
- `page/minimizedWindows.ts`: Windows that get our minimize button, by class: the game gives them none on a desktop.

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `MinimizeWindowsController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/Logger`
- `@page/PageSettings`
- `@page/dom/DomObserver`
- `@page/dom/addStyles`
