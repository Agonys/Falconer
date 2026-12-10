# Roadmap

The phases at a glance. The individual steps, with their order and dependencies, are in
[steps.md](steps.md).

Each phase ends with something the user can run. Versions follow the usual rules (feature →
minor). 0.x until regular mode can replace Multiview for daily play.

## 0. Repository

- New repo `falconer`. Toolchain from Light: Electron, electron-vite, Svelte 5, Tailwind v4,
  Biome, Vitest.
- Bring over Light's `src/core/` (protocol, connection, messages, session, utils) with its tests,
  and `scripts/` (`extractProtocol`, `watchGame`, `sampleMessages`).
- Leave out Light's `api/` login and `fingerprint/` (see `sessions-and-modes.md`).
- `AGENT.md`, `CLAUDE.md`, `docs/decisions/` (these documents become the first decisions),
  Biome import restrictions between layers.

**Done when** `pnpm check` passes and the core tests run.

## 1. Shell

- Window with tiles, rail, panes (1 / 2 / 4) and party panel. Fake data first (the C0 prototype).
- `defineFeature` and the rail built from manifests and `availability`.
- Stage rectangle → main (`ResizeObserver`), with a placeholder native view to prove positioning,
  the hidden-under-modal behaviour, and tile menus above it.

- Update window on start, and a check every 15 minutes (`updates.md`).

**Done when** the layout works at 1280×720 up to 4K, with 1–4 tiles, and a native view never
covers the shell.

## 2. Sign-in

- `Slot` state machine, partitions, sign-in view in its pane.
- Ticket capture: stop the `/game` navigation and read the handover. Verify first (open
  questions 1–2).
- `TicketService`: ask for a ticket from the partition with the recorded `x-device-fp`
  (open question 7b). Fall back to the site view on a challenge.

**Done when** a test account can sign in and reach "ticket captured" without entering the game.

## 3. Minimal session

- `ProtocolSource`: client version, mask key and codes read fresh from the live game on every entry, nothing built in (`protocol-at-runtime.md`).
- `OwnSocketSource` with the captured ticket, `GameSession`, one-click Reconnect through `TicketService`.
- Tiles and party panel live from `SessionState`.
- First core feature: `sessionStats` (XP/h, waste, profit), shown on the tile and in Insight.

**Done when** a test character plays a hunt in minimal mode for an hour, and the numbers match
what the game's own Hunt Analyzer shows.

## 4. Regular session

- Game view in its pane, `PageTapSource` over CDP, the same `GameSession` fed from it.
- Page runtime (`src/page/`) with no tweaks yet.
- Mode switch on the tile, both directions, as takeovers: the newer connection wins, and our own
  switch's 4000–4002 isn't shown as an error.
- The `GameSession` survives a switch (only the source changes), so session stats carry on.
- "Keep game page loaded" setting (off by default).

**Done when** `sessionStats` shows the same numbers for a regular character as for a minimal one,
a switch either way takes one click (plus Play/enter in the page going back to regular), and
the character keeps hunting through it.

## 5. Insight

- `drops`, `dropAlerts`, `priceRules`, `lootPresets`: cores + views. Side panels in regular mode.

## 6. Module review, one at a time

Go through `module-review.md` row by row. Each row: decide → build → smoke test → changelog.
Start with the tweaks used every day (WindowPositions, HuntLootList, PriceHighlights).

**Done when** regular mode can replace Multiview for daily play → 1.0.0.

## 7. Minimal screens, one at a time

Hunt first (the hunt list, the current hunt, loot rules), then Prey, Market, Bestiary,
Cyclopedia, Guild, Social. Each screen: record the messages with `pnpm watch-game` → handlers →
screen → actions.

## Later

- One-click switch back to regular, by handing our ticket to the page (open question 10).
- A map/scene view in minimal mode, if wanted.
- Remote host mode (the core is ready for it, but it's on hold).
