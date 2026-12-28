# The connection

## Our own socket

The tile's mode button connects the slot's character (`own/OwnConnections`, one `OwnConnection` and socket per slot). It
finds the character in that slot's account, asks for a ticket through the slot's page
(`createSiteAccess`: the page's own `fetch`, with the `x-device-fp` it last sent), or without it
when it's closed ("Reconnect without the page" below), then
`OwnSocket` (`src/core/connection`) sends `authenticate` and a `ping` every 5 s (`t` counts from
the socket's start, as the page's `performance.now()` counts from its loading). With
3 pings in a row unanswered, the next ping's turn (15–20 s after the network went) closes the
socket without waiting for the close handshake, which a dead network can't finish: the tile says
Disconnected, with Reconnect. No
`client-ready`: after a login the page sent it only some 155 s later (when it first drew the map,
it seems), so staying in the game doesn't need it. The socket's messages go to the recorder as
`own <character>`.

Our socket feeds its own `GameSession` with the same handlers (`CharacterReporter`, shared with
the page's tap), so the slot's tile keeps following the character, and hunt returns still
notify, while the page shows "taken over". The tile takes our socket's character over the page's
while ours is in. Until it's in the game the tile shows the socket's state (asking for a ticket,
connecting, played elsewhere, couldn't connect), and a Reconnect button once it's closed.

A connection that closes, or is replaced by a newer one in its slot, takes with it everything it
told the window (the views of `own/ConnectionViews`, the one table that builds them); only the hunt
catalog is kept. A replaced socket is not listened to while it closes. A click then, or after switching back,
changes nothing and tells the window nothing (`OwnConnections.playing`); only `cyclopedia-request`
still goes out while switched back.

Each screen is told on its own: one that throws is logged as `view <name>: handling failed` and the
others still are, in regular mode too.

## Starting without the game

A signed-in slot on the character list starts minimal mode from its tile, without `/game` loading
([sessions-and-modes.md](../sessions-and-modes.md), "Minimal mode straight from the character list").
The same switch while the page is still entering the game cancels that entry first, and a site
check (Turnstile) or a missing fingerprint shows the site's page instead of failing.

## Switching back, and the page

Switching back to regular keeps our socket until the player enters again in the page: that
takeover (4000–4002) is expected and logged as such, and switching to minimal again before it
keeps the same socket.

The switch to minimal opens the character's screens on their main pages (`resetScreenPages`): the
Adventures, Hunt and Bestiary sub-tabs, open hunts and bosses, searches, scroll spots and the map's
camera are as at the app's start. Which screen shows, and the Character screen's closed windows, stay.

Once our socket has the character in the game, the slot's page is closed entirely (the window
stops listing it, `gameViewAreas`), freeing all its memory, and it stays closed after the socket
closes. Main says when it's needed (`needsPage` in the connection's status), and it opens again on
the character list: Reconnect got no ticket without it, or the character switched back to regular
(the player clicks Play there). Decided with the user
(2026-12-15): always, no "Keep warm" setting.

## A window that loads again

Main keeps the sockets when the window reloads (in development, on a file change). The window puts
each slot main still has in minimal mode back into it (`isMinimal` in the connection's status,
false from a switch back to regular). Without that it showed those slots in regular mode, on the
site's character list, and the next mode switch closed the page under its own ticket request.

## Reconnect without the page

With the page closed, one click on Reconnect asks for the ticket from main (`askSiteWithoutPage`,
through `SiteAccess.callApiWithoutPage`): the slot's partition with its own cookie, and the
`x-device-fp`, user agent and character ids its page gave earlier in this run. A page that is open
is always asked instead.

The same click falls back to the page (opened again, waited for) when there is no fingerprint or
a refusal, the site's check (Turnstile) included. Two refusals don't open it, because the page
would only be told the same: a rate limit (429), and a session still being saved after 10 s of
asking. With no answer at all (a network error, or nothing in 10 s) the page stays closed and the
connection fails with Reconnect: it couldn't load either, and would put the character back in
regular mode. If the game closes the socket before the character is in, the next click asks
through the page (not when the network went silent).

The log says which way was used: `…'s page is closed, asking for a ticket without it`, then
`ticket from slot-N without its page`, or `no ticket without the page (<why>), opening it again`
and `ticket from slot-N through its page`.

Not checked in the game yet: that the site gives a ticket to a request its page didn't make.

## Moving to another world

An invitation from a character on another world comes as `transfer-offer { fromName }`, not
`party-invited`. Its card (Accept, Decline) sends one `transfer-respond { fromName, accept }`.
After a yes the server says `transfer-begin` (usually twice) and closes the socket;
`OwnConnections` then connects once by itself, 2.5 s later as the game's page does: a new ticket,
`authenticate`, nothing more. The server puts the character in the party. It does the same for any
`transfer-begin`, which in one recording reached all four characters with no offer. Not when the
close says another login took the character, or once the player switched back to regular.

The game's "Join and accept all" is left out: it sends a `party-follow-leader` by itself after the
move, which no click of ours would stand for.

## Changing character and logging out

Under the Character overview window's picture (`CharacterSwitcher`): a list of the account's other
characters and a red **Log out** button. Both only ask; `LeaveCharacterDialog`, over that pane,
warns, and nothing is sent until the player confirms.

- **The names** are the ones the site's page listed (`slot.characterNames`), kept after minimal mode
  closed the page. Without a second one there is no list.
- **Switching** is a plain connect with the other character (one ticket, then `authenticate`), as
  the site's own character list does: the server logs the previous one off. The slot's screen
  stays; the screens' pages start over. It is always warned about, since the party may be sent to
  town. It works while disconnected too.
- **Log out** sends one `logout { keepHunting, keepTraining }` on our socket, then closes it, as the
  site's `leaveGame` does. The choices are the site's "Leave the game?" ones (`listLogoutChoices`):
  hunting, keep it (Premium) or end it; at a dummy with an exercise weapon, keep training
  (Premium) or stop; in a boss room or anywhere else, one button. Only while in the game.
- After it the slot has no character: the pane shows the site's page on its character list, and the
  tile its picker and minimal mode button.

From the site's code and recordings (2026-12-26). Not checked in the game.

## While a character loads

The Adventures (Hunts), Character and Map screens show one shared panel (`screens/loading/`), centred, until our
socket is in the game and has said how the character is: the connection's real step (finding the
character, ticket, connecting, authenticating, loading), with a spinner. A failed, closed or
missing connection stops the spinner and shows why, with Reconnect (the click is the only way
it connects again). Once in, the Hunt list and the Map use the same panel for what they still lack.
So a closed connection shows the panel even where data is kept (the hunt list).

## Twitch

The stamina bonus works in minimal mode too: each character has its own Twitch player and sends
`twitch-watching` ([the Twitch README](../../src/features/twitchPlayer/README.md), "Minimal mode").
