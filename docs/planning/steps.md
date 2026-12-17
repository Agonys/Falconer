# Implementation steps

One step = one branch, reviewed and merged before the next one that depends on it. Each step is
small enough to review in one sitting and leaves the app working. Steps without a dependency
between them can be done in any order. **Real game?** marks steps that need a check against the
live game ([guides/running-the-app.md](../guides/running-the-app.md), "In the game").

## Where things stand

Done: A, B, C0–C4, D1–D4. Built ahead of their rows:

- **Regular mode** (G1, G2, G6): game views in the panes, signed in per slot
  (`persist:slot-N`), switched without flicker; `PageTap` feeds a `GameSession` per view; the page
  runtime with its tweaks ([page-tweaks.md](../page-tweaks.md)).
- **Minimal mode** (F2, F4, F5, G3, G4; G5 dropped): our own socket per slot, the Map screen, its
  own Twitch player ([minimal-mode.md](../minimal-mode.md)). The ticket comes from the slot's page,
  not from E4/E5.
- **Settings** (part of C6): General (ask before closing, low-end device mode), Game views, Top
  bar, Loot, Notifications, Dev mode; written by hand, not from manifests yet.
- **Insight** (most of H1): the Overview of every character ([insight.md](../insight.md)).
- Hunt return notifications ([hunt-return-notifications.md](../hunt-return-notifications.md)),
  message recording and `pnpm message-catalog`.

Not started: C5, E1, E3–E5, F1, F3 (as a step), H2–H5. Ask the user what comes next.

## Done

- **A. Foundations:** A1 tooling, A2 Tailwind and tokens, A3 Vitest, A4 folders and layer rules,
  A5 typed IPC, A6 session log, A7 packaging, A8 `JsonFileStore` and `workspace.json`.
- **B. Updates:** B1 update window on start, B2 download and Update & restart / Later, B3 a check
  every 15 minutes with a badge ([updates.md](../updates.md)).
- **C. Shell:** C0 layout prototype, C1 shell for real, C2 rail collapse, C3 pane rectangles to
  main with native views, C4 the overlay view for Settings and the Alt covers.
- **D. Core:** D1 frame codec, D2 protocol extractor (`pnpm protocol`), D3 router, handlers and
  `GameSession`, D4 `PageTap`.

## C. Shell

| #   | Step                                                                              | Done when                                                             | Needs      |
| --- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------- |
| C5  | Dropped: no manifests (docs/features.md); the rail and Settings stay hand-written | Switching mode collapses/expands the Game group; Insight doesn't move | C1, A4     |
| C6  | Settings built from feature settings; About (version, update status)              | A toggle survives a restart                                           | C4, C5, A8 |

## E. Slots and sign-in

| #   | Step                                                                           | Done when                                           | Needs  | Real game?   |
| --- | ------------------------------------------------------------------------------ | --------------------------------------------------- | ------ | ------------ |
| E1  | `Slot` state machine and `SlotManager` (max 4), snapshots to the window        | Add/remove slots; states shown on the tiles         | C1, A5 |              |
| E2  | Site view per slot, Sign out (the partitions are done)                         | Sign in, restart, still signed in                   | E1, C3 | test account |
| E3  | Open questions 1–2 (stop `/game`, handover in sessionStorage, ticket lifetime) | Answers recorded                                    | E2     | test account |
| E4  | Ticket capture at Play: stop `/game`, read the handover, free the view         | Ticket captured, game page never loads              | E3     | test account |
| E5  | `TicketService` (one-click ticket without the page)                            | A ticket from a click, without the character select | E2     | test account |

## F and G. Minimal and regular mode

| #   | Step                                                                 | Done when                            | Needs | Real game?   |
| --- | -------------------------------------------------------------------- | ------------------------------------ | ----- | ------------ |
| F1  | `ProtocolSource`: extract on every entry, no cache, measure the time | Logged per entry with its duration   | D2    | read-only    |
| F3  | Reconnect in one click without the page (`TicketService`)            | Reconnects after pulling the network | E5    | test account |

## H. Insight (both modes)

| #   | Step                                                                 | Done when                                                    | Needs      | Real game?   |
| --- | -------------------------------------------------------------------- | ------------------------------------------------------------ | ---------- | ------------ |
| H1  | `sessionStats`: the tile line (the Overview is done)                 | Matches the game's Hunt Analyzer over an hour, in both modes | F4, G2, C5 | test account |
| H2  | `drops` core + Drops view                                            | Same drops as the game's loot log                            | H1         | test account |
| H3  | `dropAlerts` (tile flash, ticker, optional system notification)      | Test alert from Settings                                     | H2         |              |
| H4  | `priceRules` (store + Insight view)                                  | Rules survive a restart                                      | H2         |              |
| H5  | `lootPresets`: the first action with a minimal and a regular adapter | Apply works in both modes, one click = one message           | H4, G6     | test account |

## I. Then, one at a time

- **Module review** ([module-review.md](module-review.md)): one row = decide → build → test.
  Regular mode replacing Multiview for daily play is **1.0.0**.
- **Minimal screens**: Hunt, then Prey, Market, Bestiary, Cyclopedia, Guild, Social. Each: record
  the messages ([guides/game-messages.md](../guides/game-messages.md)) → handlers → screen → actions.
- **Later:** a one-click switch back to regular by handing our ticket to the page (open question
  10); remote host mode (the core is ready for it, on hold).
