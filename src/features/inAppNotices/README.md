# In-app notifications in the game page

## What the player gets

A card at the top right of a regular character's pane ("Level up", the name, the time, one line),
gone after 6 s or on a click. On while its kind is on in Settings → Notifications. Minimal mode's
cards are the window's own ([hunt-return-notifications.md](../../../docs/hunt-return-notifications.md#in-app-notifications)).

- A game page is a native view over the window, which can't draw over it, so the page draws them.
- Read only: nothing is sent to the game, and a click on a card doesn't reach it.
- A page that loads again shows no card until the next one is raised or goes.

## Where the code is

`src/features/inAppNotices/page/` (the game page's side):

- `page/InAppNoticesController.ts`: draws the cards it is given, in a shadow root.

Outside this folder:

- `src/main/notifications/InAppNotices.ts`
- `src/renderer/src/stores/inAppNotices.svelte.ts`
- `src/shared/notifications/inAppNotifications.ts`
- `src/shared/ipc/gamePageChannels.ts`, `src/preload/game.ts`, `src/main/views/createGameView.ts`

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

`page/index.ts`: `InAppNoticesController`, started by `src/page/main.ts`, which calls its `show`
for main.

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/PageZoom`
