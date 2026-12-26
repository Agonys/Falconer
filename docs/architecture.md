# Architecture

## The one idea

Each character has a **message source**. The source is the only part that differs between the
two modes:

```
                 ┌──────────────────────────── main process ──────────────────────────────┐
 Minimal:        │ OwnSocketSource ──┐                                                      │
  ws → server    │  (our socket)     │   decoded         ┌───────────────┐   snapshots     │
                 │                   ├─► messages ──────►│ GameSession    │──(IPC, throttled)──► window (Svelte)
 Regular:        │ PageTapSource ────┘   (both ways)     │  router        │                 │
  game page ──── │  (CDP frames of the                   │  SessionState  │◄── intents ──────── window clicks
  its own socket │   page's socket)                      │  handlers      │                 │
                 │                                       └───────┬───────┘                 │
                 │                         intent → action (one click) ┘                         │
                 │                           minimal: encode + send on our socket           │
                 │                           regular: ask the page tweak / not offered      │
                 └──────────────────────────────────────────────────────────────────────────┘
```

- **OwnSocketSource** (minimal, `OwnSocket` in `src/core/connection/`): It opens the socket with the ticket
  from sign-in, then handles `authenticate`, `ping` and the close codes.
- **PageTapSource** (regular, `PageTap` in `src/main/game/`): attaches `webContents.debugger` to the game view and listens to
  `Network.webSocketFrameReceived` / `Network.webSocketFrameSent`. It decodes the frames with the
  same `decodeFrame`. The page is not modified for this, and it sees every frame from the first
  one. DevTools open on the same view don't disturb it: opened before or after the attach, docked
  or detached, closed again, frames and `Network.getResponseBody` keep working and nothing detaches
  (tried on Electron 45.6.2, FAL-17).

Both sources emit `{ direction, message }`. From there on everything is shared: the
`MessageRouter`, the handlers, `SessionState`, and everything computed from them (XP/h, balance, drops,
battle roster, party). A feature written once works in both modes.

Sending is the one part that isn't symmetric. In minimal mode we encode the message and send it.
In regular mode the page owns the socket. An action is then either done through the page (our
tweak calls the game's own method, e.g. `importLootConfig`) or isn't offered at all, because the
game's own UI is right there. The exception is Insight's loot presets, which call the game's own methods for a regular
character ([insight.md](insight.md#loot-presets)).

## Processes

| Process                  | What runs there                                                                                                   | May import                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| main                     | Slots, message sources, `GameSession`s, message handlers, stores, positioning the native game views, the CDP taps | `core`, `features/*/main`, `shared`, Electron |
| window (renderer)        | The shell (tiles, rail, panes, party), screens                                                                    | `shared`, `features/*/renderer`, Svelte       |
| game page (regular only) | The page runtime and the regular-mode tweaks (`page.js`)                                                          | `page`, `features/*/page`                     |
| sign-in page             | The site's own login and character select. Only a small preload that reads the ticket handover.                   | —                                             |

`core` stays free of Electron, the DOM and Svelte, as it did in Light.

## Folders

Where things are: [folders.md](folders.md). The code is in layers (`src/core/`, `src/main/`,
`src/renderer/`, `src/shared/`), with one folder per game area in each layer that needs one,
named the same (`core/guild/`, `renderer/src/screens/guild/`). Page tweaks and their own parts
are feature folders instead (`src/features/<name>/`, with only the parts they need: `shared/`,
`main/`, `renderer/`, `page/`; [features.md](features.md)). Biome's `noRestrictedImports`
enforces who may import whom, in the layers and the features (`biome.json`, `overrides`).

## State to the window

The main process owns the slots and pushes what the window shows, throttled (minimal mode's views
are listed in `@shared/views/OwnViews`, built by `main/game/own/ConnectionViews`, sent on one
channel, `game-views:own-view`, and kept in one store, `ownViews`), so the window never computes
game logic. Big,
fast-changing data (the map, creatures) goes as changes rather than whole snapshots.

## A constraint of regular mode: native views sit on top

A regular-mode character's page is a `WebContentsView`, drawn above the window's HTML. Nothing in
the Svelte UI can overlap it: menus, tooltips, toasts and modals included. So:

- The window measures each pane's body (`ResizeObserver`) and sends the rectangles. The main
  process puts each regular pane's game view exactly there. A game view never covers the tiles,
  the rail, the party panel or a pane header.
- Dropdowns and popovers stay out of the panes, or open toward the rail and tiles.
- Modals (settings, confirmations), the Alt arrange covers and menus that may open over a game
  page are drawn in the overlay: one transparent `WebContentsView` (`overlay.html`) kept above
  the game views, sized by main to what it shows. The games keep running under it.
- Side panels in regular mode (stats, drops) shrink the game view instead of floating over it.

## When a page crashes

Every page whose process dies is loaded again (`restartCrashedPage`): at most 3 times in
10 minutes, then it's left dead. Loading again never enters a character or connects a socket of
ours; that stays the player's click.

- **Game page:** back to the site's character list, where the player enters again.
- **Window:** what it had put over the game views (Settings, the Alt covers) goes. The new one gets
  back the remembered layout, minimal mode's connections as main holds them (`own-statuses`; no
  page is placed before that answer) and each slot's account, character and portrait
  (`replay-slots`). The game views and our sockets live in main and carry on. Which pane was
  focused or full size and what each minimal screen had open are lost.
- **Overlay:** hidden while dead, then shows again what it was showing, "Close the app?" included.
  Once given up, the window closes without asking: nobody could answer.
- **Covers:** hidden, then loaded again. **Twitch players:** `TwitchPlayers` checks its own.
