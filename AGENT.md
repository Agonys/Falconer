# AGENT.md

Guide for agents working on **Falconer**: a desktop client for https://huntera.com.br that runs up
to 4 characters, each either in the game's own page (regular mode) or in a light view of our own
over the game's WebSocket (minimal mode). Electron + Svelte 5 + TypeScript, built by
electron-vite, checked by Biome.

The project is being set up step by step under the user's supervision. Add only what is asked.

The plan and every decision so far are in [docs/](docs/README.md). Read `docs/README.md`, then the
document for the area you work on. The next step to build is in `docs/steps.md`. Keep `docs/` up
to date when a decision changes.

## Rules

- **Display aid only.** One click of the player sends at most one game message. No automation.
  The only messages sent by themselves are listed in docs/README.md (`authenticate`, `ping`,
  `client-ready`, and `twitch-watching` while minimal mode's Twitch player really plays).
- **Never more than 4 slots**: the game's per-person limit.
- **Testing in the game: only the most recently active character**, the one at the top of the
  character list, unless the user names another. An account has one character in the game at a
  time: entering with any other logs the one in game off wherever it is played, stopping what it
  does (it can send the whole party to town). If the site asks "Enter with X? … will force Y to
  log off", it's the wrong character: cancel.
- **Versioning** (`package.json` → `version`): every merge into `main` moves it, in the merge
  commit: feature → minor, tweak or fix → patch, big restructure → major (0.3.0 was the first).
- **Only what's asked, and ask when the choice is the user's.** The user reviews every step and
  tests in the game themselves: you can't enter the game, so say plainly what you couldn't check.
- Keep this file up to date when you add, move or change files.

## Code style

Biome formats and lints (`pnpm format`, `pnpm lint`). Beyond that: full, descriptive names (no
abbreviations, no one-letter variables), small functions, early returns, one main function or
class per file named after the file, tunable numbers with the unit in the name (`POLL_MS`).

Blank lines group what belongs together:

- A guard sits right under the value it checks, with no blank line between them.
- A `return` with a value always has a blank line before it, unless the line above only builds
  that value. A bare `return;` stays right under the line before it.

```ts
export function getView(viewId: string): ViewDefinition {
  const view = VIEWS.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Unknown view ${viewId}`);

  return view;
}
```

An `if` whose body is one short statement stays on one line without braces
(`if (!view) throw …;`, `if (!focused) return;`). A short exit (`return;`, `stop('…')`) may
stay inline on a long line that fits the 100 characters. A body that does work (an assignment,
a call with several arguments) gets braces once the line is long, and so does any line that
only just fits; never a wrapped body. Guards side by side take the same form.

## Commands

```
pnpm dev        # the app with hot reload
pnpm build      # into out/
pnpm start      # the built app
pnpm typecheck  # tsc (node side) + svelte-check (window)
pnpm lint       # biome check;  pnpm format applies its fixes
pnpm test       # vitest run;  pnpm test:watch reruns on change
pnpm check      # typecheck, lint, test, build
FALCONER_UPDATE_WINDOW=hold pnpm dev   # the update window stays open (also hold:downloading, hold:ready); =check runs the real check
FALCONER_UPDATE_BADGE=ready pnpm dev   # the tile row's update badge with a sample version (also downloading)
FALCONER_DEBUG_PORT=9301 pnpm start   # a DevTools port to every page, game views included (never in the packaged app)
pnpm page list                     # the pages on that port (FALCONER_DEBUG_PORT, else 9301)
pnpm page eval '<expression>'      # runs it in every game page and prints its JSON value (--file, --match, --first)
pnpm find-in-game <text>           # the site's script chunks holding <text>, saved outside the repo (--around 400)
pnpm message-catalog               # docs/protocol/messages.md and .html from the recordings in logs/messages/ (--from, --offline)
pnpm release --test  # build both and publish <version>-test.<n> as a prerelease (ask first); pnpm release for real
pnpm dist:linux # the AppImage into release/;  pnpm dist the Windows installer (Wine on Linux)
```

## Messages between the window and main

The window reaches the main process only through `window.falconer` (step A5):

- `invoke(channel, request)` → a promise of the answer. `subscribe(channel, listener)` → a
  function that stops listening.
- **Adding a channel:** declare it in `shared/ipc/invokeChannels.ts` (or `eventChannels.ts`),
  add its name to `isInvokeChannel.ts` (`isEventChannel.ts`), and its handler with a request
  check in `main/ipc/handlers/`, listed in `createInvokeHandlers.ts` (or, for `update:*`, in
  `createUpdateWindowHandlers.ts`; for `overlay:*`, in `createOverlayHandlers.ts`). TypeScript
  fails the build if any of these is missing.
- Each page's channels are answered only for that page (`registerInvokeHandlers`), until it
  closes; game pages are web content too.
- Game pages have one message of their own, sent by their preload: `game-page:save-window-spot`
  (`shared/ipc/gamePageChannels.ts`, answered by `main/ipc/listenToGamePages.ts`, which checks the
  sender and the request). Everything else reaches them from main (`runPageTweaks`).

## Logging

Everything that happens goes to `logs/recent.log` (step A6), so a problem can be followed from
the log alone. In development it's in the project folder and the terminal shows it too, in
colour (`colorLogLine`: level, source, JSON details in lime; `NO_COLOR` turns it off); a
packaged app keeps it in the data folder. A session that didn't end cleanly (crash, kill, power
cut) is kept as `crash-<time>.log` on the next start; the last 10 stay.

Each runtime has one `Logger`, a class of static methods: `Logger.debug / info / warn / error`.
It's always called by that name, imported where it's used; never passed in as a parameter or
renamed (`log`, `logger`). Tests spy on it: `vi.spyOn(Logger, 'warn')`.

- **Main:** `@main/logging/Logger`. `Logger.crash` for errors that leave the app in an unknown
  state: the log is then kept as a crash log.
- **Window and overlay:** `@renderer/utils/Logger`. It goes through the console, which main
  reads into the log under the page's name. Anything else's console warnings and errors,
  uncaught errors included, are logged too, with their place in the code.
- **Game page (tweaks):** `@page/Logger`, read the same way under the game view's name.

What to log:

- **Start-up and shut-down**, step by step: what was loaded, from where, with which values.
- **Every action that changes state**: layout, focus, swaps, modes, views, rail, settings,
  files saved. Only real changes: focusing the already focused slot logs nothing.
- **Every boundary that can refuse or fail**: IPC refusals (`warn`), handler failures
  (`error`), files that are missing (`info`), unreadable (`warn`) or can't be written
  (`error`).
- **Every `catch`** logs what failed and the error, then falls back or rethrows. Nothing is
  swallowed silently.

Levels: `debug` for details only worth reading while working on something (kept when run from
source, or in the packaged app with Settings → Dev mode → Debug log; Alt and pane arranging are
`debug`), `info` for what happened, `warn` for something refused or replaced by a default,
`error` for something that failed. A line names what it's about in words a reader understands
later (`focus → slot-3 (Corvin)`), with details as an object after the message. URL parameters
are removed before writing, since they can hold login tokens; never log a password or ticket
on purpose.

## Tests

Vitest. Tests live in `tests/`, mirroring `src/`: the tests for
`src/renderer/src/stores/workspace.svelte.ts` are in `tests/renderer/stores/workspace/`.

- **Only tests that can catch a bug in our logic.** No tests that repeat a data table (a list
  of layouts, vocation abbreviations), check a one-line wrapper around a library (`Intl`), a
  trivial setter or toggle, or a case that can't fail whatever the code does. Ask: what
  mistake would make this test fail?
- **One file per behaviour**, not per module: `setLayout.test.ts`, `focusSlot.test.ts`,
  `swapSlots.test.ts`. A module with one behaviour gets one file named after it
  (`game/healthColor.test.ts`). No catch-all `app.test.ts` or smoke test.
- **`describe` names the function or situation, `it` says the outcome** in plain words, so the
  output reads as a spec: `swapSlots › when only one of them is on screen › shows the other one
  in that pane`.
- **Each test builds its own state** and checks one thing. No state shared between tests, no
  order between them.
- **Blank lines group by concept, as in the code**: setup and the action are one block. A single
  `expect` follows right under them; several `expect`s form their own block after a blank line.
- **Builders in `tests/<area>/support/`** give a valid default and take only the fields the test
  is about: `buildCharacter({ mode: 'minimal' })`, `buildSlot()`, `createTestWorkspace('grid')`.
  Tests never use the prototype's fixtures in `src/`.
- **Tables for the same rule with many values**: `it.each` with named rows
  (`'$percent percent is $step'`), not one test per value.
- Stores are classes, exported alongside their app-wide instance, so a test makes a fresh one:
  `new Workspace(slots)`, `new Arrangement()`.
- Import with `@renderer/…` for the code under test and `@tests/…` for support files.

## Git workflow

- Work on a branch (`feat/…`, `fix/…`, `docs/…`), not on `main` unless the user says so.
- **A new branch starts from an up-to-date `main`.** The one exception: a variant built on a
  feature that already has its own branch starts from that branch. The branch it started from
  is its **parent**.
- The user edits files too: check `git status` first, never revert their changes.
- **When a task is done and working** (`pnpm check` passes, and the app was run where the
  change shows, see "Checking in the real app"), end your message with
  **REQUIRED MANUAL VERIFICATION**: what to check, and how. Then wait. Don't merge before the
  user confirms it works.
- **Once the user confirms**: squash-merge the branch into its parent as one commit, delete the
  branch, and push when the parent is `main`. Never merge half-done or failing work: gate the
  merge on the check in one command (`set -e`), never chain it with `;`.
- **Ask first** before publishing a GitHub release (`-test` ones too), changing the repo's
  visibility, force-pushing or rewriting pushed history.
- Commit messages: `feat: …`, `fix: …`, `docs: …`, `build: …`, saying what the player or
  developer gets. **No `Co-Authored-By` line**, ever.
- The repo is public: never commit the game's own code (its scripts, chunks, saved frames).
- The game's pictures are built on the player's machine into `<userData>/library/` (docs/library.md):
  never commit its sheets, data files, icons or anything rendered from them.
  Test fixtures copy only shapes, with made-up names and numbers.

## Checking in the real app

The user runs Hyprland on Wayland and plays in this app. Always run it under Xvfb, unless the
check is about the game's networking (the socket, its messages, the protocol).

- After `pnpm build`, run it under Xvfb, always wrapped, with a fresh data folder in your
  scratchpad: `env -u WAYLAND_DISPLAY XDG_SESSION_TYPE=x11 xvfb-run -a -s "-screen 0
  1600x1000x24" ./node_modules/.bin/electron . --ozone-platform=x11
  --remote-debugging-port=9333 --user-data-dir=<scratch folder>`. Without `xvfb-run`, or
  without the X11 switches (Electron follows `WAYLAND_DISPLAY`), it opens on the user's screen.
  Its log is in `<scratch folder>/logs/recent.log`. One instance per data folder: a second start
  with the same folder quits at once. Stop it by the PIDs `pgrep` gives, never with a pattern
  that also matches your own shell's command line.
- `pnpm page list` / `pnpm page eval --port 9333 '<expression>'` read its pages; a signed-out
  game page still runs the page tweaks, so fake markup put into it checks a tweak's CSS.
- Clicks, keys and screenshots work with `xdotool` and `import` on the Xvfb display. Drags
  don't: send them as DOM drag events through the DevTools port (`http://127.0.0.1:9333/json`
  lists the pages: the window, `overlay.html`, the game views).
- **Checks in the game** (the game's networking, page tweaks) need the user's signed-in slots,
  so they run on the user's display. First ask the user to close their running Falconer, if any, and wait for them to
  confirm. Then build and start it yourself, in the background, with their own data folder (no
  `--user-data-dir`): `./node_modules/.bin/electron . --remote-debugging-port=9333`. Its log is
  the project's `logs/recent.log`. Enter the game only as in "Rules" (the most recently active
  character), change no game settings, claim nothing, and put back anything a test changed.
  When you're done, close it and say so.
- **The user's own running app**, started with `FALCONER_DEBUG_PORT=9301 pnpm start` (or
  `pnpm dev`): `pnpm page list` and `pnpm page eval '<expression>'` read their live game pages
  (the DOM, the game's state, what a tweak did) without restarting anything. Read only: no
  clicks, keys or calls that send a game message, nothing that changes a setting. Say what you
  read.
- Anything else inside the game (party, hunts, how the tile looks) the user checks. Ask them to
  restart the app (main-process changes need it) and to look at `logs/recent.log` in the
  project folder, which is rewritten on every start.

## Learning the game's messages

Handlers are written from real messages, never guessed:

- `pnpm protocol` prints what the live client has built in now (`--json` for the tables).
- **Settings → Dev mode → Record game messages** writes every message of every game view, both
  ways, to `logs/messages/messages-<time>.jsonl` (`main/game/MessageRecorder.ts`, fed by the page
  tap). Secrets (tickets, tokens…) keep only their length; past 300 of one type in a recording,
  1 in 25 is kept, except in the 30 s after a view's `authenticate` (the login). The recordings hold account data: they stay in `logs/`, never in the repo.
- **`pnpm message-catalog`** turns them into `docs/protocol/messages.md` and a page to browse,
  `docs/protocol/messages.html` (search, direction filters, example, schema, what answers what): per message, how often
  and in how many views it was seen, its fields as a type (`?` when not always there; strings
  listed only when few, repeated and identifier-like, never under name/text-like keys), the
  server messages that came within 1.5 s of each client one, and what the live game has that no
  recording holds yet. Examples are masked (`<player>`, `<account>`, `<text, N chars>`), but the
  catalog stays local: `docs/protocol/` is gitignored, never committed. Handlers are written against it.
- Multiview (`~/Workspace/huntera`) has `scripts/socketLog.mts`: it records a running game's
  socket to `logs/socket-<character>-<time>.jsonl` there, decoded. Those files show each
  message's exact shape. They stay out of this repo.
- Light (`~/Workspace/huntera-light`) has the handlers for many messages already; its `core` is
  where ours came from. Its `docs/decisions/` explains the protocol (`protocol.md`), sign-in
  (`login.md`, `device-fingerprint.md`) and why connections live in main.
- A message nobody handles is counted in `SessionState.unhandledCounts`.

## Styling

Tailwind v4, utility classes in the markup; no `<style>` blocks in components.

- Tokens live in `@theme` in `src/renderer/src/app.css`: colours (`bg-surface`, `text-ink-muted`,
  `border-line`, `text-focus`, `bg-health-full`…) and named sizes (`w-rail`, `h-tile-row`,
  `p-pane-gap`). Add a token there rather than repeating an arbitrary value.
- Styles that aren't one element's (base rules, scrollbars, striped placeholders) go in `app.css`
  as `@layer base` rules or `@utility`.
- A state that changes a colour picks one class (`isFocused ? 'border-focus' : 'border-line'`),
  never two of the same property: Tailwind's order, not the markup's, would decide.
- Tiles and panes are size containers: `@max-[280px]/tile:hidden`, `@max-[520px]:p-2.5`.

## Folders

Import across folders with an alias, and with `./` only within the same folder; never `../`
(Biome fails it). Aliases: `@renderer/` (window), `@main/`, `@core/`, `@shared/`, `@page/`, `@features/`, `@tests/`, `@scripts/` (tests only).

**Layers.** Biome's `noRestrictedImports` (`overrides` in `biome.json`) enforces who may import
whom, with a message saying why:

| Layer                              | May import                      | Never                                      |
| ---------------------------------- | ------------------------------- | ------------------------------------------ |
| `src/shared/`                      | nothing outside itself          | everything else                            |
| `src/core/`                        | nothing outside itself          | Electron, Svelte, window, shared, features |
| `src/features/*/core`              | its own feature, core           | `ui`, `page`, Electron, Svelte, window     |
| `src/main/`                        | shared, core, Electron          | window code, Svelte                        |
| `src/preload/`                     | shared, Electron                | everything else                            |
| `src/renderer/`                    | shared, Svelte, `features/*/ui` | Electron, main, core, `features/*/core`    |
| `src/page/`, `src/features/*/page` | shared, `page`, its own feature | Electron, Svelte, main, core, window       |

`config/` doesn't exist yet: it is created with its first file, and its rules are already in
place.

| Folder                           | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `build/`                         | Packaging resources: `icon.svg` / `icon.png`, `installer.nsh`. The config is `electron-builder.config.mjs`; see `docs/packaging.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `.github/workflows/`             | `build.yml`: run by hand; checks, builds the installer and the AppImage, and publishes them if asked (no / test / release)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `scripts/`                       | `release.mts` (`pnpm release`, see `docs/packaging.md`) and its helpers; `protocol.mts` (`pnpm protocol`: what the live game's client has built in now); `messageCatalog.mts` and `messageShapes.mts` (`pnpm message-catalog`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `src/core/`                      | Pure game logic, no Electron. `protocol/`: `FrameCodec` (the game's frames: mask, deflate, batches, `[code, fields]`), `xorMask`, `ProtocolTables` (read from the site at runtime, never built in), `extractProtocol` (reads them from the site's scripts by shape). `messages/`: `MessageRouter`, `defineHandler`, one handler per message type (`handlers/`). `session/`: `GameSession` (one entry into the game, from a `MessageSource`), `SessionState`. `utils/`: validators. Its `package.json` marks it as ES modules, so scripts run its files with node                                                                                                                                                                                                                                                                  |
| `src/main/`                      | Electron main process: `configureApp` (pins the data folder, drops debug switches when packaged, `FALCONER_DEBUG_PORT` from source, adds `--enable-low-end-device-mode` unless Settings → General turned it off, reading settings.json itself since switches come before `Settings`), single instance, the window. `ipc/`: one handler per invoke channel, each checking its request, grouped by the window that may send it (`createInvokeHandlers` for the app window, `handlers/createUpdateWindowHandlers` for `update:*`, `handlers/createOverlayHandlers` for `overlay:*`); `createInvokeListener` refuses other senders.                                                                                                                                                                                                   |
| `src/preload/`                   | `window.falconer` (`invoke`, `subscribe`): lets only the channels in `shared/ipc` through; `game.ts`: the game views' preload, only `falconerGame.saveWindowSpot` (send only, `shared/ipc/gamePageChannels`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `src/main/updates/`              | The start-up update: `checkForUpdateOnStart` (update window, then the main window), `checkForUpdate` (electron-updater with a time limit), `UpdateOffer` (Update & restart, Later), `readUpdateWindowDevMode` (`FALCONER_UPDATE_WINDOW`). While running: `BackgroundUpdates` (owns the download, checks every 15 min), `createBackgroundUpdates` (electron-updater, or a sample for `FALCONER_UPDATE_BADGE`), `offerRestartToUpdate` (confirm, then install). See `docs/updates.md`                                                                                                                                                                                                                                                                                                                                               |
| `src/main/game/`                 | Reading the game in regular mode: `PageTap` (the game view's own socket through the DevTools protocol, decoded with tables read for every entry), `attachDevTools`, `followCharacter` (who is in the game and how, to the window, at most 4 times a second), `toInGameCharacter` (only what's on screen, in whole percents), `runPageTweaks` (runs the page tweaks in each game view and sends them the settings; see `docs/page-tweaks.md`)                                                                                                                                                                                                                                                                                                                                                                                      |
| `src/main/views/`                | The native views over the window's page, built by `createPageLayers`: `GameViews` (one native view per regular character, placed where the window measured it, hidden or closed), `createGameView` (the `WebContentsView` in the slot's saved partition `persist:slot-N`, its zoom, a click focuses the pane, `followCharacter` attached), `Overlay` and `createOverlayView` (the transparent view above the games: Settings, Alt covers), `shellKeys` (F1–F4, Ctrl+1–4, Ctrl+Backquote or Ctrl+0 and Alt passed to the window; Alt only from keys),`isGameViewPlacements`, `isOverlayState`                                                                                                                                                                                                                                      |
| `src/main/logging/`              | The session log: `LogFile` (writes at once, trims at 5 MB, keeps crash logs), `Logger`, the hooks for app and page failures and for page consoles, `startLogging`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `src/main/stores/`               | Files in the data folder: `JsonFileStore` (atomic write, every read sanitised to defaults); `createStores` lists them. `workspace.json`: layout, rail and tile order; `settings.json`: the Settings window's; `window-spots.json`: where game windows were left (`main/windowSpots/`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `src/main/settings/`             | `Settings` (the app's settings while it runs: applied, then saved to `settings.json`), `sanitizeAppSettings`, `isAppSettings`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `src/page/`                      | The game page's runtime, built into one script that main runs in each game view (`docs/page-tweaks.md`): `main.ts` (starts the tweaks), `BaseController`, `Registry`, `PageSettings`, `Logger`. `game/`: finding the game's code by shape (`gameChunks`, `GameSceneHook`: the scene, and skipping its methods; `hookGameScene`). `frames/`: `FrameMonitor` (whether the page draws). `dom/`: `addStyles`, `DomObserver`, `setStyle` (writes only changes), `getMapRect`                                                                                                                                                                                                                                                                                                                                                           |
| `src/features/`                  | One folder per feature (`docs/features.md`). For now only page tweaks: `floatingTexts/page/`, `lighting/page/`, `spellEffects/page/`, `frameRate/page/`, `windowPositions/page/`, `minimizeWindows/page/`, `navIcons/page/`, `topBar/page/`, `twitchPlayer/page/`, `lootColors/page/`, `portrait/page/`, `huntLoot/page/`, `marketWindow/page/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/shared/`                    | What both sides use. `ipc/`: the channel contract (`invokeChannels`, `eventChannels`), the `FalconerApi` type, channel allowlists. `logging/`: `formatLogDetails`, the window's log prefix. `workspace/`: layout ids, the slot ids and `isTileOrder`, `WorkspacePreferences` and their defaults. `updates/`: `UpdateWindowState`, `AppUpdateStatus`. `views/`: `GameViewPlacement` (where the window wants each game view, and its zoom), `readShellShortcut` (F1–F4, Ctrl+1–4, Ctrl+Backquote or Ctrl+0: the window's keys, read the same in every page),`GameViewCharacter`(the character in a game view, as the window shows it).`overlay/`: `OverlayState`(what the overlay shows).`settings/`: `AppSettings` and their defaults, `restartSettings` (the ones read only at start: Settings marks a change "Restart required") |
| `src/renderer/`                  | The windows' pages: `index.html` (the main window), `update.html` (the update window), `overlay.html` (the overlay view); Svelte 5                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `src/renderer/src/shell/`        | The window's frame, by area: `topBar/` (tile row, tiles, update badge, layout picker), `rail/` (rail, its groups, party panel), `panes/` (pane grid, pane, idle slot and page placeholders). See `docs/layout.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `src/renderer/src/updateWindow/` | The update window's page: its entry and `UpdateWindow.svelte`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `src/renderer/src/overlay/`      | The overlay's page: `Overlay.svelte` shows what main sends, `SettingsDialog`, `ArrangeCovers` (Alt-drag a pane onto another); `settings/`: its pages, sections and setting rows (`RestartRequired` under a start-only one); `ExitDialog` ("Close the app?", or "Restart the app?" from Settings' Restart now)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `src/renderer/src/screens/`      | What a pane shows for a view (Session, Hunt, placeholders). Becomes `features/*/ui` later                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `src/renderer/src/components/`   | Generic building blocks with no app state (`VitalBar`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `src/renderer/src/stores/`       | `$state` stores: `workspace` (slots, panes, focus, modes, the characters in game and their party), `arrangement` (drags, Alt), `settings` (open or not), `gameViewAreas` (measures the game areas, sends them to main), `overlayLayer` (decides what the overlay shows, measures the panes for it), `updateStatus` (the badge's, from main)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `src/renderer/src/definitions/`  | Fixed lists: `layouts`, `views` (stands in for feature manifests)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `src/renderer/src/types/`        | Shared types, one file per subject: `character`, `partyMember`, `slot`, `view`, `layout`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `src/renderer/src/game/`         | The game's own rules: vocation abbreviations, health colour thresholds                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `src/renderer/src/utils/`        | Small helpers: `formatCompactNumber`, `Logger` (the window's log)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `src/renderer/src/fixtures/`     | Fake data for the prototype (`createFixtureSlots`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `src/renderer/src/assets/`       | Images bundled into the window: `falconer-logo.svg` (full logo), `falconer-mark.svg` (the shield alone, for the collapsed rail)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `tests/`                         | Vitest tests, mirroring `src/`; builders in `tests/<area>/support/`. See "Tests"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
