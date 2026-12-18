# Friend invite button

## What the player gets

Settings → Game views → Friend invite button (setting `gameViews.friendInviteButton`, on by
default, regular mode): a **+** button at the end of every online friend's row in the game's
Friends List. One click does exactly what right-click → "Invite to party" does. Offline friends
and the Ignored tab have none.

- **It calls the game's own `partyInviteByName`**, the method behind that menu item, which sends
  one `party-invite-name` message. We build and send nothing.
- **Rows the game redraws get it again** (the list is rebuilt on every change and search).
- **The row keeps its gestures**; the button swallows its own click and double click, so it
  doesn't also open a private message (or the menu, on the phone layout).
- **No button** until the game's state object is found, or if it loses that method (logged once).

## Where the code is

- `page/FriendInviteController.ts`: the buttons, in the game page.

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

`page/index.ts`: `FriendInviteController`, started by `src/page/main.ts`.

## Depends on

- `@page/BaseController`, `@page/Logger`, `@page/PageSettings`
- `@page/dom/DomObserver`, `@page/dom/addStyles`
- `@page/game/GameStateHook`

## Owns

- Setting `gameViews.friendInviteButton`.

## Tests

`tests/features/friendInvite/page/`, with a fake list: which rows get the button, and that one
click makes one call.
