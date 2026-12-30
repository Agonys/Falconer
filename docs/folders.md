# Folders

One line per folder. A folder's files: `git ls-files <folder>`; what a file does: the comment at
its top. Update this when you add, move or rename a folder (a test checks that each has a line).
The layers
(who may import whom) are enforced by Biome's `noRestrictedImports` (`biome.json`, `overrides`),
whose messages say why, and by the plugins in `lint/`. Imports across folders use an alias, `./` only
within a folder, never `../` (lint checks it): `@renderer/`, `@main/`, `@core/`, `@shared/`, `@page/`, `@features/`, `@tests/`,
`@scripts/` (tests only). Scripts import with relative paths: node runs them without aliases.

## Repository

- `.claude/skills/orchestrator/`: `/orchestrator`, which starts the orchestrator.
- `.claude/settings.json`: Claude Code hooks and permissions: the hooks (what each does:
  [guides/commands.md](guides/commands.md)), the blocked
  `pnpm dev` / `start`, and ask-first for force push, releases and Taskora deletions
  ([guides/orchestrator.md](guides/orchestrator.md)).
- `README.md`, `CONTRIBUTING.md`, `LICENSE`: the project's front page, its rules for contributors
  and its licence (PolyForm Noncommercial);
  `docs/images/` holds the README's screenshots (WebP, one per file: replace a file to retake it).
- `build/`: packaging resources (`icon.svg` / `icon.png`, `installer.nsh`); the config is
  `electron-builder.config.mjs` ([packaging.md](packaging.md)).
- `install.sh`: Linux install for the current user (`curl` one-liner, `--uninstall`,
  `FALCONER_APPIMAGE=` for a local build).
- `.github/workflows/build.yml`: on every push to `main`; checks, builds the installer and the
  AppImage, and publishes them as a test or a release once approved.
- `.githooks/`: the check of a commit's message, on after `pnpm maintainer-setup`.
- `.github/workflows/check.yml`: `pnpm check` on every pull request.
- `lint/`: Biome plugins for what its own rules can't say: no raw `webContents.send` in main, no send
  on the game's socket outside the connection, no import from another feature.
- `scripts/`: developer tools run through `pnpm` (what each does:
  [guides/commands.md](guides/commands.md)), and the helpers and tests that go with them
  (`tests/scripts/`). Never part of the app.
- `tests/`: Vitest, mirroring `src/`, plus `tests/docs/` (feature READMEs have their headings; paths
  and links in the docs lead somewhere; every folder has its line here); builders and fakes in
  `tests/<area>/support/`, and in `tests/support/` those for every area
  ([guides/testing.md](guides/testing.md)).

## `src/core/`: game logic, no Electron, DOM or Svelte

Its `package.json` marks it as ES modules, so scripts run its files with node.

- `actionBar/`: the action bar, its cooldowns, and the game's list of actions.
- `bosses/`: the daily bosses, their rooms and notices.
- `bosstiary/`: the Bosstiary's bosses and a boss's "Default".
- `connection/`: minimal mode's socket, and what may be sent without a click (`UnaskedMessage`).
- `dailyReward/`: the day's training weapon.
- `depot/`: the depot and the Account chest, with the chest's prices.
- `dispatch/`: "Dispatch loot" and the loot choices, both modes.
- `guild/`: the guild, its log and expeditions; `guildPermissions` alone says which rank does what.
- `hunt/`: a hunt about to start and why one is refused.
- `imbuing/`: the imbuement shrine.
- `inventory/`: what a click on an item, or a drop, sends.
- `library/`: decoders for the game's pictures ([library.md](library.md)).
- `map/`: `WorldMap` and floor changes.
- `market/`: the auction house and both traders.
- `messages/`: `MessageRouter`, and one handler per message type in `handlers/`.
- `prey/`: reads the Prey slots.
- `protocol/`: `FrameCodec`, and the tables read from the site at runtime, never built in.
- `session/`: `GameSession` (one entry into the game) and its `SessionState`.
- `social/`: friends, ignored names, referrals.
- `training/`: where training can start, how far each skill is.
- `utils/`: validators.

## `src/main/`: Electron main process

Beside the folders: `index.ts`, `configureApp` (data folder, debug switches) and `quitOnSignals`.

- `changelog/`: what changed since the version the player had ([updates.md](updates.md)).
- `drops/`: every character's loot ([insight.md](insight.md#drops)).
- `game/`: reading the game. `PageTap` for regular mode; the site's answers and names; what the
  window is told of a character.
  - `own/`: minimal mode's sockets: `OwnConnections`, `OwnConnection` (one connect; it and
    `OwnTwitch` alone send by themselves), and `ConnectionViews`, what its screens are told.
  - One folder per game area (`battle/`, `market/`, …) with its `<Area>Service`: the whole of what
    the window can do there. `createAreaServices` builds them; a click goes out by `own/sendClick`.
- `ipc/`: one handler per invoke channel, each checking its request; `sendEvent`, the one way to
  push a message to a window ([guides/ipc.md](guides/ipc.md)).
- `killRates/`: how fast each character kills in each hunt.
- `library/`: the game's pictures, built on the player's machine ([library.md](library.md)).
- `logging/`: log files, and failure and console hooks ([guides/logging.md](guides/logging.md)).
- `notifications/`: the system's and the app's own notices
  ([hunt-return-notifications.md](hunt-return-notifications.md)).
- `savedActions/`: the skill window's saved actions.
- `settings/`: the settings, checked, applied, then saved.
- `stores/`: the files in the data folder: versions, migrations, backups
  ([stored-data.md](stored-data.md)).
- `updates/`: the start-up update window and background updates ([updates.md](updates.md)).
- `views/`: the native views over the window's page: game views, overlay, Twitch players, the
  window's shortcuts ([layout.md](layout.md)).

## `src/preload/`

`window.falconer` (`invoke`, `subscribe`, only the channels in `src/shared/ipc/`), `game.ts` for the
game views, and two for Twitch frames. Each preload is one self-contained file.

## `src/page/`: the game page's runtime

One script run in each game view ([page-tweaks.md](page-tweaks.md)).

- `dom/`: styles and watching the page's elements.
- `frames/`: `FrameMonitor`.
- `game/`: finds the game's code by shape, hooks its scene and state, `sendLootMessage`.

## `src/features/`

One folder per feature, `page/` in it for a page tweak, with a `README.md`
([features.md](features.md)).

## `src/shared/`: used by both sides

- `actionBar/`: which actions are locked or the same.
- `bestiary/`: the stages' kills and price.
- `changelog/`: `changelog.json`, every version's lines, and its types.
- `dispatchLoot/`: which items can go where, totals, the loot preset's rows.
- `huntEntry/`: what a hunt's button does now, a route's limits.
- `ipc/`: the channels' contract and allowlists, `FalconerApi`.
- `keyboard/`: a key with its modifiers, the rebindable shortcuts.
- `logging/`: how a log line writes its details and its window.
- `lootCode/`: the game's loot code.
- `lootColors/`: an item's value and its colour.
- `notifications/`: the kinds of in-app notice.
- `overlay/`: what the overlay page is told.
- `settings/`: `AppSettings`, how the Route page's table is sorted.
- `sounds/`: the request to play a sound.
- `time/`: a notification's HH:MM.
- `twitch/`: Twitch's logo and web origins.
- `updates/`: the update's state.
- `views/`: what the window is told: the character sheet, `OwnViews`, game view placement.
- `workspace/`: what `workspace.json` holds: layout, slot ids, tracked monsters, Market
  favorites.

## `src/renderer/src/`: the windows' pages (Svelte 5)

The pages themselves are `index.html`, `overlay.html` and `update.html`, one folder up.

- `assets/`: the logo and the sounds.
- `clicks/`: a screen's clicks that keep nothing.
- `components/`: parts with no app state: `LoadingSpinner`, `ContextMenu`, `AnchoredPopover` (the
  panel a button opens under itself), `ChatBox`, `AmountInput`, the item tooltip. Look here before
  making one.
- `definitions/`: the layouts and views there are.
- `game/`: vocations, health colours.
- `library/`: icon addresses, item names and descriptions.
- `navigation/`: minimal mode's Back and Forward, and the search field Ctrl+F goes to.
- `overlay/`: the overlay page, with the Settings window's pages in `settings/`.
- `screens/`: what a pane shows, one folder per screen. Hunts are in `hunt/` (`list/`, `analysis/`,
  `detail/`, `route/`, `loot/`), bosses in `adventures/`, the skill window in `map/skills/`.
- `shell/`: around the panes: `topBar/`, `rail/`, `panes/`, `notices/` ([layout.md](layout.md)).
- `stores/`: `$state` stores, one per subject.
- `types/`: types only the window uses.
- `updateWindow/`: the update window.
- `utils/`: `Logger`, sounds, number formats.

## Where a new file goes

- A tweak of the game's page: `src/features/<name>/page/` ([guides/adding-a-page-tweak.md](guides/adding-a-page-tweak.md)).
- A game-message handler or the state it fills: `src/core/` ([guides/adding-a-minimal-screen.md](guides/adding-a-minimal-screen.md)).
- A screen or a settings page: `src/renderer/src/screens/` or `overlay/settings/`.
- Something in main with no screen: `src/main/<area>/` ([guides/adding-a-main-feature.md](guides/adding-a-main-feature.md)).
- A type both sides use: `src/shared/`. A setting: [guides/adding-a-setting.md](guides/adding-a-setting.md).
- A new feature folder: [features.md](features.md). A test: the same path under `tests/`.
