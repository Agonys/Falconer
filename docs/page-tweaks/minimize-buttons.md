# Minimize buttons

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
  [twitch.md](twitch.md)). Minimized, the whole window is clipped away and a square button
  with its logo goes last in the game's city actions (`.hud-city-actions`),
  with the game's `hud-city-action` class for its look and height, 1:1; it expands the window.
  Without that row, the window folds to its header (`.twitch-body` at height 0) like the others.
- **Settings → Game views → Minimize buttons** removes the buttons and expands the windows; what
  was minimized comes back when it's turned on again.
