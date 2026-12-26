# Adding a minimal-mode screen

A minimal-mode screen is drawn by us from the game's messages, with no game page. The data flows:
server message → handler (`src/core`) → `SessionState` / `WorldMap` → main pushes it to the window
→ a store → a Svelte screen. Decisions and the Map as built: [minimal-mode.md](../minimal-mode.md).
Both modes feed the same handlers, so what a handler computes works in regular mode too.

**Never:** send a game message from a handler or a timer. One click of the player sends at most
one message ([features.md](../features.md), "Actions"). Don't guess message shapes: record them
first ([game-messages.md](game-messages.md)).

## Files, in order

1. **Learn the message.** `pnpm find-message <type>` for what the catalog has; if it has nothing,
   record it (Settings → Dev mode → Record game messages), then `pnpm message-catalog`.
2. **Handler:** `src/core/messages/handlers/<name>.ts` with `defineHandler('<type>', …)`, validating
   every field it reads (`@core/utils/validators`) and ignoring the message when one is wrong.
   every field it reads (`@core/utils/validators`) and returning `false` when one is wrong (it is
   counted and logged; a message it just has no use for now returns nothing).
3. **State:** a field on `SessionState` (`src/core/session/`), or a class in `src/core/` for
   something big (the Map's `WorldMap`).
4. **To the window:** add the view to `OwnViews` (`@shared/views/OwnViews`, its type in
   `@shared/views/`), its name to `isOwnViewName`, and a `SlotView` to the table in
   `src/main/game/own/ConnectionViews.ts` (how it's built from the state goes in the area's
   `<Area>Service`); nothing compiles with one missing. It needs no channel and no store of its
   own: it is sent as `game-views:own-view` and cleared with the connection, and a screen reads
   `ownViews.get(slotId, name)`, asking with `ownViews.load(slotId, name)` as it opens. Big, fast
   data goes as changes on a channel of its own, not whole snapshots.
5. **Screen:** `src/renderer/src/screens/<name>/<Name>Screen.svelte`; register the view in
   `definitions/views.ts` (`modes: ['minimal']`) and in `screens/ScreenView.svelte`.
   Copy `screens/map/MapScreen.svelte`.
6. **An action** (a click that sends): minimal sends one message through the session; regular
   asks a page tweak. No `regular` means no button there. The click is a method of the area's
   service (`src/main/game/<area>/<Area>Service`), called by its handler
   (`src/main/ipc/handlers/create<Area>Handlers.ts`).

## Test and check

- Handlers: `tests/core/session/` style, a fake `SessionState` and a message shaped like the
  catalog's example. Test what a wrong field does (nothing).
- The screen must fit a quarter pane (~640×360): container queries on the pane, never the window.
- Needs a connected character, so it can't be checked here: say so, and what to look at in the
  game. Test only with the most recently active character (AGENTS.md).
