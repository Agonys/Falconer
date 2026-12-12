# Module review

Each of Multiview's modules gets one decision before it's built in Falconer. The **Proposal**
column is a starting point to go through together, one row at a time. Fill in **Decided** when
it's agreed.

Fates:

- **Core**: becomes a feature core fed by messages, so it works in both modes. The UI is rewritten
  in Svelte.
- **Tweak**: stays a regular-mode page tweak, mostly as it is.
- **Both**: a core for the data, and a tweak for what it changes on the game's page.
- **Replace**: the need stays, the way it's met changes.
- **Drop**: not needed any more.

## Data and services (`src/game/services/`)

| Module                                                                          | What it does now               | Proposal                                                                        | Decided |
| ------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------- | ------- |
| `ExperienceMeter`                                                               | XP/h from the page             | **Core** `sessionStats`: from `player-stats` messages                           |         |
| `BalanceMeter`                                                                  | Loot/waste of the hunt         | **Core** `sessionStats`: from `hunt-analyzer-update`, supply use, `item-values` |         |
| `lootDrops`, `DropSource`                                                       | Every drop and its monster     | **Core** `drops`: from `loot-drop` / `loot-add` and the creature messages       |         |
| `priceRules`                                                                    | Value rules and alert settings | **Core** `priceRules` (the rules are app data, stored in main)                  |         |
| `gameConnection`                                                                | Finds GameState in the page    | **Tweak runtime** (`src/page/`), only for tweaks that call the game             |         |
| `optionsTab`                                                                    | Our tab in the game's Options  | **Drop**: settings live in Falconer's own Settings                              |         |
| `frameMonitor`, `viewSettings`, `domObserver`, `storage`, `addStyles`, `logger` | Page plumbing                  | **Tweak runtime**                                                               |         |

## Controllers (`src/game/controllers/`)

| Controller            | What it does now                          | Proposal                                                                                                                        | Decided                                                                                              |
| --------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `MultiviewFeed`       | Sends characters, drops and icons to Live | **Drop**: the tap gives the same data. Icons: see `IconStore`                                                                   |                                                                                                      |
| `BattleList`          | Monsters in view, by health               | **Both**: `BattleRoster` becomes a core; minimal shows it in the Hunt screen, regular as a side panel. Drop the in-page window? | **Skipped for now** (2026-12-12)                                                                     |
| `DropAlerts`          | Banner for valuable drops                 | **Core** + app-level alert (tile flash, ticker, system notification) in both modes. The in-page banner is optional              | **Global**: one setting in the app's Settings for every client, tied to the price rules (2026-12-12) |
| `PriceHighlights`     | Slot borders by value, ◈ rules window     | **Both**: rules → core + Insight "Price rules"; borders → tweak (regular), our inventory (minimal)                              | **Global**: rules in the app's Settings, the same in every client (2026-12-12)                       |
| `LootPresets`         | Save/apply loot rules                     | **Both**: see `features.md` example                                                                                             |                                                                                                      |
| `HuntLootList`        | Loot row toggles, dispatch switch         | **Tweak**; minimal gets the same controls in its Hunt screen                                                                    | **Tweak**, settings global for every client (2026-12-12)                                             |
| `HuntReportColumns`   | "Last hunt" in 3 columns                  | **Tweak**; minimal: our own report screen                                                                                       | **Tweak** (2026-12-12)                                                                               |
| `HuntReportItemTiles` | Loot/supplies as tiles                    | **Tweak**; minimal: same tiles in our report screen (shared Svelte?)                                                            |                                                                                                      |
| `DispatchMiddleClick` | Middle-click toggles Sell                 | **Tweak**; minimal: same gesture in our inventory                                                                               | **Tweak** (2026-12-12)                                                                               |
| `CollapsibleWindows`  | Collapse game windows                     | **Tweak**                                                                                                                       | **Tweak**, as `minimizeWindows` with the game's own − / ❐ buttons and a setting                      |
| `WindowPositions`     | Remembers game window spots               | **Tweak** (`WindowSpotStore` stays in main)                                                                                     | **Tweak**, ported with its setting; spots in `window-spots.json`                                     |
| `AdventuresScroll`    | Keeps list scroll                         | **Tweak**                                                                                                                       | **Skipped for now** (2026-12-12)                                                                     |
| `TradeWindowSize`     | Bigger trade window                       | **Tweak**                                                                                                                       | **Tweak**, ideally resizable by dragging its corner (2026-12-12)                                     |
| `TopBar`              | NPC Shop / Auction buttons, hides clutter | **Tweak**                                                                                                                       | **Tweak**, with its own Settings tab: a visibility switch for every single button (2026-12-12)       |
| `NavIcons`            | Line icons in the top bar                 | **Tweak**                                                                                                                       | **Tweak**, ported; its setting moved to Falconer's Settings                                          |
| `TwitchBlocker`       | Twitch player doesn't open by itself      | **Tweak**                                                                                                                       | **Skipped for now** (2026-12-12)                                                                     |
| `FloatingTexts`       | Floating texts off                        | **Tweak**; minimal has no map yet                                                                                               | **Tweak**, ported with its setting                                                                   |
| `Lighting`            | Lighting off                              | **Tweak**                                                                                                                       | **Tweak**, ported with its setting                                                                   |
| `FrameRate`           | FPS limit, counter                        | **Tweak**; minimal: n/a                                                                                                         | **Tweak**, ported with its settings (Game / 30 / 20 / 15, counter)                                   |

## App side (`src/app/`, `src/views/`)

| Module                                                         | Proposal                                                                                                        | Decided |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------- |
| Overlay, tab bar, interactive overview, Hold Alt               | **Replace** by the shell (tiles, rail, panes). Keep the "keyboard follows the mouse" idea for the 4-pane layout |         |
| Stacked game views (`layoutViews`)                             | **Replace**: one game view per regular pane. Characters not on screen stay alive (zero-size, not destroyed)     |         |
| Live page (`CharacterCard`, `DropLog`, `GoldPanel`)            | **Replace** by Insight → Session / Drops, and the tiles                                                         |         |
| `DropStore`, `LootPresetStore`, `WindowSpotStore`, `IconStore` | **Keep**, moved to `src/main/stores/`                                                                           |         |
| `SettingsStore`, Settings modal                                | **Replace**: settings from feature manifests (`features.md`)                                                    |         |
| `Updater`, What's new, changelog, release scripts              | **Keep**                                                                                                        |         |
| Logging (`recent.log`, crash logs)                             | **Keep**                                                                                                        |         |
| `scripts/socketLog.mts`                                        | **Keep**, as `pnpm watch-game` (Light's version)                                                                |         |

## App decisions (2026-12-12)

- **Live page**: skipped for now; Session, Drops and the rest come later as Insight views.
- **Window snapping** (our own windows): skipped for now.
- **Close confirmation**: when the app is about to quit, ask whether the player is sure, as
  Multiview does, with a "Don't ask again" checkbox that is remembered and closes at once from
  then on.
- **DevTools hotkey**: never in the packaged app (only in development, as now).
- **Account menu on a tile**: not needed.
- **Player avatar on the slot's tile**: to explore and describe first (the game draws it on an
  88×88 canvas in its header, `#header-portrait canvas`).

## Item icons

Multiview captures icons from the page (`drawItemIcon`). Minimal mode has no page. Options:

1. Fetch the game's sprite sheet / icon URLs directly (if they're static assets: check).
2. Keep capturing in regular mode and reuse the cache in minimal (incomplete for new items).

Prefer 1 if the assets are plain files. Settle it before the first minimal screen with items.
