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
  its own socket │   page's socket)                      │  feature cores │                 │
                 │                                       └───────┬───────┘                 │
                 │                         intent → ActionRouter ┘                          │
                 │                           minimal: encode + send on our socket           │
                 │                           regular: ask the page tweak / not offered      │
                 └──────────────────────────────────────────────────────────────────────────┘
```

- **OwnSocketSource** (minimal): Light's `GameConnection`. It opens the socket with the ticket
  from sign-in, then handles `authenticate`, `ping` and the close codes.
- **PageTapSource** (regular; built in D4 as `PageTap`, `src/main/game/`): attaches `webContents.debugger` to the game view and listens to
  `Network.webSocketFrameReceived` / `Network.webSocketFrameSent`. It decodes the frames with the
  same `decodeFrame`. The page is not modified for this, and it sees every frame from the first
  one. Multiview's `scripts/socketLog.mts` already does this over the DevTools port.

Both sources emit `{ direction, message }`. From there on everything is shared: the
`MessageRouter`, the handlers, `SessionState`, and every feature's core (XP/h, balance, drops,
battle roster, party). A feature written once works in both modes.

Sending is the one part that isn't symmetric. In minimal mode we encode the message and send it.
In regular mode the page owns the socket. An action is then either done through the page (our
tweak calls the game's own method, e.g. `importLootConfig`) or isn't offered at all, because the
game's own UI is right there.

## Processes

| Process                  | What runs there                                                                                                | May import                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| main                     | Slots, message sources, `GameSession`s, feature cores, stores, positioning the native game views, the CDP taps | `core`, `features/*/core`, `features/*/actions`, `shared`, Electron |
| window (renderer)        | The shell (tiles, rail, panes, party), feature views                                                           | `shared`, `features/*/ui`, Svelte                                   |
| game page (regular only) | The page runtime and the regular-mode tweaks (`page.js`)                                                       | `page`, `features/*/page`                                           |
| sign-in page             | The site's own login and character select. Only a small preload that reads the ticket handover.                | —                                                                   |

`core` stays free of Electron, the DOM and Svelte, as in Light (`connections-in-main.md`).

## Folders

```
src/
  core/                 from Light, unchanged: protocol, connection, messages, session, utils
  features/
    <feature>/
      feature.ts        manifest: id, label, where it goes in the rail, availability per mode
      core/             state + message handlers (main process, both modes)
      actions.ts        intents and how each mode carries them out
      ui/               Svelte views and panels
      page/             regular-mode tweak, if any (bundled into page.js)
    index.ts            the list of features (one array, order = rail order)
  main/
    slots/              Slot (state machine), SlotManager
    sources/            OwnSocketSource, PageTapSource
    signIn/             SiteView, ticket capture, TicketService, fingerprint header recorder
    views/              game view and sign-in view creation, pane positioning
    stores/             settings, drops, loot presets, window spots, item icons
    ipc/
  page/                 regular-mode runtime: BaseController, Registry, domObserver,
                        gameConnection, guardedWrites (from Multiview's src/game/)
  preload/
  renderer/
    shell/              the frame: topBar/, rail/, panes/, settings/
    screens/            pane content until features/*/ui takes over
    components/         generic building blocks, no app state
    stores/             $state stores; later mirrors of the slots
    definitions/        fixed lists: layouts, views, settings
    types/, game/, utils/
  shared/               IPC channel names, types, feature manifest types
  config/
```

Biome's `noRestrictedImports` enforces the "may import" column:

- `features/*/core` must not import `ui` or `page`.
- `ui` must not import `core`, only `shared` types.
- `page` must not import `main`.

The full table, as configured, is in AGENT.md ("Folders").

## State to the window

Same as Light: the main process owns the slots and sends each slot's snapshot at most every
`SLOT_PUSH_INTERVAL_MS`. Each feature core contributes its own part of the snapshot
(`snapshot.features[featureId]`), so the window never computes game logic. Big, fast-changing
data (the map, creatures) goes as changes rather than whole snapshots, once it exists.

## A constraint of regular mode: native views sit on top

A regular-mode character's page is a `WebContentsView`, drawn above the window's HTML. Nothing in
the Svelte UI can overlap it: menus, tooltips, toasts and modals included. So:

- The window measures each pane's body (`ResizeObserver`) and sends the rectangles. The main
  process puts each regular pane's game view exactly there. A game view never covers the tiles,
  the rail, the party panel or a pane header.
- Dropdowns and popovers stay out of the panes, or open toward the rail and tiles.
- Modals (settings, confirmations), the Alt arrange covers and menus that may open over a game
  page are drawn in the overlay: one transparent `WebContentsView` (`overlay.html`) kept above
  the game views, sized by main to what it shows (decided in C4). The games keep running under it.
- Side panels in regular mode (stats, drops) shrink the game view instead of floating over it.
