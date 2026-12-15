# Implementation steps

One step = one branch, reviewed and merged before the next one that depends on it. Each step is
small enough to review in one sitting and leaves the app working. Steps without a dependency
between them can be done in any order.

**Real game?** marks steps that need a check against the live game. Those run the app on the
user's display with their own slots, after they close their running copy and confirm. A check
enters the game only with the most recently active character (the top of the character list),
unless the user names another: entering with any other logs the one in game off (`AGENT.md`,
"Rules" and "Checking in the real app").

## Where things stand

Updated 2026-12-11. Done: A, B, C0–C4, D1–D4. D4 went further than its row, on the user's
request, for regular mode only:

- Game views load the site in `persist:slot-N`, so a sign-in survives a restart (part of E2).
- `PageTap` feeds a `GameSession` per game view (most of G2; the clientVersion cross-check is
  in). The tile shows name, level, vocation, health, mana, and the hunt or "In town"; the party
  list shows the game's party (F4 and F5, regular mode only), with a magic shield over the mana
  bar for our own characters (the game sends a member's shield to nobody else, so it comes from
  that character's own `player-vitals`: `manaShield`, `manaShieldMax`, `manaShieldMs`). Handlers so far: `welcome`,
  `creature-appear`, `player-stats`, `player-vitals`, `party-update`, `instance-enter`,
  `hunt-catalog`.
- Not yet confirmed in game by the user: health, mana, hunt and party (`9407cb9`).

Still fixture data: XP/h, profit, waste and session time (H1), the activity's duration, the
outfit. Next, as last discussed: C5, C6, then E and H1. Ask the user which.

Waiting on the user, 2026-12-11:

- Confirming `9407cb9` in the game (see above).
- Moving the folder map out of `AGENT.md` into `docs/folders.md`, as a list, to make
  `AGENT.md` cheaper to read. Proposed, not started; it waits for this branch to be merged.

## A. Foundations

| #   | Step                                                                                                                                                                  | Done when                                                                   | Needs | Real game? |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ----- | ---------- |
| A1  | ✅ Repo, tooling: Electron, electron-vite, Svelte 5, TypeScript, Biome                                                                                                | `pnpm check` passes                                                         | —     |            |
| A2  | ✅ Tailwind v4 and the colour tokens (`app.css`)                                                                                                                      | A token used in `App.svelte`; Biome reads Tailwind directives               | A1    |            |
| A3  | ✅ Vitest, `pnpm test`, added to `pnpm check`                                                                                                                         | One passing test                                                            | A1    |            |
| A4  | ✅ Folder skeleton and layer rules: `core/`, `shared/`, `config/`, `features/`; Biome `noRestrictedImports` (core can't import Electron/Svelte, ui can't import core) | A deliberate bad import fails `pnpm lint`                                   | A1    |            |
| A5  | ✅ Typed IPC: channel names in `shared/`, `window.falconer` with typed `invoke` / `subscribe`, arguments checked in main                                              | A ping round-trip from the window, typed at both ends                       | A4    |            |
| A6  | ✅ Session log: `logs/recent.log`, the window's console, uncaught errors, `crash-*.log` after an unclean end                                                          | A thrown error in main and in the window both land in the log               | A1    |            |
| A7  | ✅ Packaging: electron-builder, AppImage + Windows installer, `pnpm dist` / `pnpm dist:linux`, icon                                                                   | Both build; the AppImage starts                                             | A1    |            |
| A8  | ✅ Store in the data folder: `JsonFileStore` (atomic write, sanitised read); `workspace.json` remembers the layout, the rail and the tile order                       | Layout and rail survive a restart; a broken file falls back to the defaults | A5    |            |

## B. Updates

| #   | Step                                                                                                                      | Done when                                                      | Needs | Real game? |
| --- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----- | ---------- |
| B1  | ✅ Update window on start: check with a time limit, opens the main window on its own when up to date / failed / timed out | Starts straight into the main window with no release published | A7    |            |
| B2  | ✅ Download + "Update & restart" / "Later" in the update window                                                           | A test release updates an installed AppImage                   | B1    |            |
| B3  | ✅ Check every 15 minutes while running, badge, "Restart to update"                                                       | Found and offered without a restart                            | B2    |            |

## C. Shell

| #   | Step                                                                                                                                 | Done when                                                                                                            | Needs      | Real game? |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| C0  | ✅ Layout prototype, fake data: panes (1 / 2 side by side / 4), focus, tiles, rail by mode, pane headers, mode switch                | Behaviour agreed with the user                                                                                       | A1         |            |
| C1  | ✅ Shell layout for real, from the prototype: tile row, rail, panes, party panel, layout picker                                      | Looks right from 1600×900 to 4K (1920×1080 the standard), 1–4 tiles; usable at 1280×720                              | A2, C0, A8 |            |
| C2  | ✅ Rail: collapse to icons (by the player only), remembered (C0, A8). Views per character are not remembered (decided)               | Survives a restart                                                                                                   | C1         |            |
| C3  | ✅ Pane rectangles → main (`ResizeObserver`); one placeholder `WebContentsView` per regular pane; click into a view focuses its pane | Changing layout, resizing and collapsing the rail keep them aligned; they never cover the shell                      | C1, A5     |            |
| C4  | ✅ Modals and tile menus over a native view: a transparent overlay view above the game views draws Settings and the Alt covers       | The tile menu and a modal are usable while the placeholder is in its pane (tile menus reuse it once they have items) | C3         |            |
| C5  | `defineFeature` manifests; the rail built from them and `availability`, with a fake mode switch                                      | Switching the fake mode collapses/expands the Game group; Insight doesn't move                                       | C1, A4     |            |
| C6  | Settings: `settings.json` through the A8 store, a window built from feature settings; About (version, update status)                 | A toggle survives a restart                                                                                          | C4, C5, A8 |            |

## D. Core

| #   | Step                                                                                                                                                                                                  | Done when                                                  | Needs      | Real game?             |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ---------- | ---------------------- |
| D1  | ✅ Protocol from Light: `frameCodec`, `xorMask`, decode/encode, taking the tables as a parameter (nothing built in)                                                                                   | Light's codec tests pass with fixture tables               | A3, A4     |                        |
| D2  | ✅ Protocol extractor in `core` (`extractProtocol(fetchText)`); `pnpm protocol` prints with it                                                                                                        | Unit test on a saved chunk; the script reads the live site | D1         | read-only              |
| D3  | ✅ `MessageRouter`, `defineHandler`, validators, `SessionState`, `GameSession` taking a `MessageSource` interface (no socket inside). For now the state holds only the player (name, level, vocation) | Router and session tests with a fake source                | D1         |                        |
| D4  | ✅ `PageTap` (regular mode's source): the game view's socket through the debugger, decoded; the tile shows the character in game                                                                      | The tile shows the real name after Play                    | D2, D3, C3 | the user's own sign-in |

## E. Slots and sign-in

| #   | Step                                                                                                                 | Done when                                             | Needs  | Real game?   |
| --- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------ | ------------ |
| E1  | `Slot` state machine and `SlotManager` (max 4), snapshots to the window; tiles show real slot states                 | Add/remove slots; states shown on the tiles           | C1, A5 |              |
| E2  | Site view: partition per slot, the site in its pane, Sign out                                                        | Sign in with a test account, restart, still signed in | E1, C3 | test account |
| E3  | Check open questions 1–2 (stop `/game`, handover in sessionStorage, ticket lifetime), write the answer into the docs | Answers recorded                                      | E2     | test account |
| E4  | Ticket capture at Play: stop `/game`, read the handover, free the view                                               | Ticket captured, game page never loads                | E3     | test account |
| E5  | `x-device-fp` recorder and `TicketService` (one-click ticket); open question 7b                                      | A ticket from a click, without the character select   | E2     | test account |

## F. Minimal mode

| #   | Step                                                                                                                   | Done when                                                                         | Needs      | Real game?   |
| --- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ---------- | ------------ |
| F1  | `ProtocolSource`: extract on every entry, no cache, measure the time                                                   | Logged per entry with its duration                                                | D2         | read-only    |
| F2  | `OwnSocketSource`: connect with the ticket and extracted values, authenticate, ping/latency, close codes → slot states | A test character enters; latency on the tile; a takeover shows "played elsewhere" | D3, E4, F1 | test account |
| F3  | Reconnect (one click) through `TicketService`                                                                          | Reconnects after pulling the network                                              | F2, E5     | test account |
| F4  | First handlers: `welcome`, `player-stats` → tile (name, level, vitals, activity)                                       | Tile follows the character live                                                   | F2         | test account |
| F5  | Party panel live                                                                                                       | Matches the game                                                                  | F4         | test account |

F2 started early, then became minimal mode itself (G3 and G4 with it): the tile's mode button
connects the slot's character (`OwnConnections`, one socket per slot). It finds the character in
that slot's account, asks for a ticket from the slot's page (`createSiteAccess`: the
page's own `fetch`, with the `x-device-fp` it last sent), then `OwnSocket` (`src/core/connection`)
sends `authenticate` and a `ping` every 5 s (`t` counts from the socket's start, as the page's
`performance.now()` counts from its loading). No `client-ready`: after a login the page sent it
only some 155 s later (when it first drew the map, it seems), so staying in the game doesn't
need it. The socket's messages go to the recorder as `own <character>`. F4 too: our socket feeds
its own `GameSession` with the same handlers (`CharacterReporter`, shared with the page's tap), so
the slot's tile keeps following the character, and hunt returns still notify, while the page
shows "taken over". The tile takes our socket's character over the page's while ours is in.
In minimal mode the tile shows the socket's state until it's in the game (asking for a ticket,
connecting, played elsewhere, couldn't connect) and a Reconnect button once it's closed.
Switching back to regular keeps our socket until the player enters again in the page: that
takeover (4000–4002) is expected and logged as such, and switching to minimal again before it
keeps the same socket. The page is kept loaded, hidden, in minimal mode ("keep warm"; G5's
"Free memory" is still to do).
The Twitch stamina bonus works in minimal mode too: its own Twitch player and `twitch-watching`
(docs/page-tweaks.md, "Twitch").
The Map screen (minimal mode only, `screens/map/`) draws our socket's `WorldMap`
(`src/core/map`): the terrain's walkable and blocked tiles from `scenario-terrain` (sent once per
terrain and connection, before `instance-enter`), the player's floor, and the creatures from
`creature-appear/move/health/disappear`, the party from `party-update`. Stairs, ladders and holes
are yellow, as on the game's minimap: the appearances with automap colour 210, read from the
game's own appearances file at runtime (`readFloorChanges`; checked against every floor change in
the recordings). Creatures glide on the window's own clock (`CreatureMotions`), since their
batches come late.

## G. Regular mode

| #   | Step                                                                                                        | Done when                                          | Needs      | Real game?   |
| --- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------- | ------------ |
| G1  | Regular game view: Play goes into `/game`; per-slot views in its pane, others kept alive hidden             | 2 test characters, switching tiles swaps the views | E2, C3     | test account |
| G2  | `PageTapSource` over CDP → the same `GameSession`; clientVersion cross-check; open question 4               | Tile and party live in regular mode too            | G1, D3, F4 | test account |
| G3  | Mode switch regular → minimal (takeover, session state kept, view freed)                                    | Character keeps hunting; stats continue            | G2, F2, E5 | test account |
| G4  | Mode switch minimal → regular; our own 4000–4002 not shown as an error                                      | Same                                               | G3         | test account |
| G5  | "Keep game page loaded" setting; open question 9 (memory)                                                   | Decide keep or drop the setting from the numbers   | G3, C6     | test account |
| G6  | Page runtime: `page.js` injected into the game view, `BaseController`, `Registry`, `domObserver`, no tweaks | An empty controller logs once per load             | G1         |              |

C6 started early too: Settings has a General page with "Ask before closing". Closing the window
asks "Close the app?" in the overlay, as Multiview does (`askBeforeClosing`), with a "Don't ask
again" checkbox that turns the setting off; Restart to update never asks.

G6 started early, with the first tweaks (FloatingTexts, Lighting, FrameRate) and their settings: the runtime
is in `src/page/` without `domObserver` yet, and `settings.json` exists, with a Settings window
written by hand until C5/C6 build it from manifests. See [page-tweaks.md](page-tweaks.md).

## H. Insight (both modes)

| #   | Step                                                                            | Done when                                                    | Needs      | Real game?   |
| --- | ------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---------- | ------------ |
| H1  | `sessionStats`: XP/h, waste, profit; tile line + Insight page (every character) | Matches the game's Hunt Analyzer over an hour, in both modes | F4, G2, C5 | test account |
| H2  | `drops` core + Drops view                                                       | Same drops as the game's loot log                            | H1         | test account |
| H3  | `dropAlerts` (tile flash, ticker, optional system notification)                 | Test alert from Settings                                     | H2         |              |
| H4  | `priceRules` (store + Insight view)                                             | Rules survive a restart                                      | H2         |              |
| H5  | `lootPresets`: the first action with a minimal and a regular adapter            | Apply works in both modes, one click = one message           | H4, G6     | test account |

## I. Then, one at a time

- **Module review** (`module-review.md`): one row = decide → build → test → changelog. Start with
  WindowPositions, HuntLootList, PriceHighlights. Regular mode replaces Multiview → **1.0.0**.
- **Minimal screens**: Hunt, then Prey, Market, Bestiary, Cyclopedia, Guild, Social. Each: record
  the messages (`pnpm watch-game`) → handlers → screen → actions.

## Order

```
A1 ─┬─ A2 ── C1 ─┬─ C2
    │            ├─ C3 ── C4 ── C6
    │            ├─ C5 ───────┘
    │            └─ E1 ── E2 ─┬─ E3 ── E4 ─┐
    ├─ A3 ─┐                  ├─ E5 ───────┼─ F3
    ├─ A4 ─┴─ D1 ─┬─ D2 ── F1 ┤            │
    │       A5    └─ D3 ──────┴── F2 ── F4 ── F5
    ├─ A6                      G1 ── G2 ── G3 ── G4, G5;  G1 ── G6
    └─ A7 ── B1 ── B2 ── B3                    H1 ── H2 ── H3, H4 ── H5
```

A8 follows A5 and comes before C1, C2 and C6.

A2–A8 and D1–D3 need nothing from the game, so they can be done first and in parallel.
