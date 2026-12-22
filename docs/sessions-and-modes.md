# Sessions and modes

## Prior art: another app's "eco mode" (seen by the user, 2026-12-10)

- Eco mode is its own WSS connection, with a summary view instead of the game.
- Starting eco mode with nothing signed in says "No account connected — sign in to start" and
  shows a browser view, where the player clicks PLAY. The view appears instantly, so it was
  already loaded in the background.
- Going back from eco mode shows, in the game page: "Your session was taken over by a newer
  login on this account. Your character is still in the world — entering again resumes where
  you left off." The player enters again by hand.
- Memory went from 2.5 GB to 1.5 GB when switching one character from regular to eco.

What that tells us:

1. **A newer connection takes over; the character stays in the world.** The server closes the
   older socket (4000–4002) and nothing happens to the character. Switching modes doesn't
   interrupt a hunt.
2. **They get a fresh ticket without the player clicking Play.** The page was already in the
   game when eco mode took over, so eco mode asked for its own ticket, using the browser's
   session.
3. **They close the game page in eco mode and keep only a light site page.** The ~1 GB freed is
   the game page (the Phaser scene, its textures, the game's state). A light page of the site
   probably stays loaded: "Sign in → Play" appears instantly, and going back shows a "taken
   over" screen to enter again from, rather than the whole game loading from scratch.

Falconer does all three. The default "Free memory" below is the same as 3.

## Four accounts, one per slot

As in Multiview: four partitions, `persist:slot-1` to `persist:slot-4`, one per slot, and a slot's
partition never changes. That keeps at most four accounts in the app, as the rules require.
Falconer never adds, swaps or forgets accounts: to use another account in a slot, the player
logs out on the site's page there and signs in with the other one.

- **Logged in or not** comes from the site's page itself: its character list means logged in,
  its login or front page means not (`followAccount`).
- **The site's page shows its login form whenever its sign-in check fails**, not only when
  signed out: `loadMe()` asks `/api/auth/me`, and any failure (no answer, rate limit, server
  error, refusal) sets nobody signed in, though the cookie stays. `followAccount` logs why
  ("the site's sign-in check failed": status, the answer's `error` code, `retry-after`).
- **The login cookie is written to disk as soon as it changes** (`keepSignInSaved`): Chromium
  otherwise batches cookie writes for about 30 s, so a sign-in followed by a crash or a killed
  process would be lost.
- **The name** shown for a slot that isn't in game is the account's last character played,
  only while the account is logged in. It's read from the site's own `/api/characters` answer
  when its page shows the character list (most recently played first, as the page selects it),
  through the DevTools protocol already attached to the page: Falconer sends nothing. The page's
  router going to `/` or `/login` means signed out (`followAccount`).
- **Every slot loads the site's page at start** (character list or login form): it's light, and
  signing in goes through it in both modes anyway.

## Sign-in goes through the site's own page

Light signs in by calling the API from Node. That means we must imitate the `x-device-fp`
fingerprint and handle Turnstile, 2FA, `busy`/`saving` retries and Google sign-in ourselves.
Falconer leaves all of that to the site's page:

1. The slot's partition (`persist:slot-N`) loads `https://huntera.com.br` in a **site view** in
   its pane. The player signs in there. The `tw_session` cookie stays in the partition, so it
   survives restarts.
2. The player picks a character.
   - **Regular:** they click Play and the page goes into `/game` as usual. `PageTap` reads it.
   - **Minimal:** the slot tile's mode button, on the character list or in the game. We ask for our
     own ticket (below) and connect; from the list, the heavy game page never loads. The ticket
     the page gets for itself is never read or used (stopping its navigation to `/game` to take
     it was the first plan, dropped).

## Asking for a ticket ourselves

`OwnConnections.connect`, run only from a click of the player (Switch, Reconnect), sends
`POST /api/game-tickets { characterId }`:

- **The slot's page is open:** the page's own `fetch` sends it.
- **The page is closed** (minimal mode closes it): main sends it with the `fetch` of the slot's
  partition: its own cookie (`tw_session`), Chromium's network stack, and the site as `Origin`, as
  our socket says too. If the site answers without a ticket, the page is opened again and asked
  ([minimal-mode.md](minimal-mode.md), "Reconnect without the page").
- `x-device-fp`: the site's code builds it in the page and adds it to every `/api/*` call. We
  record the latest value per partition with `webRequest.onBeforeSendHeaders` (filter
  `https://huntera.com.br/api/*`) and send the same one. Nothing is faked, and the value comes
  from this machine's real page.
- `challengeRequired` (Turnstile) or a missing fingerprint, once the page itself was asked: the
  slot shows the site's page ("When the site wants its own page" below).

## Minimal mode straight from the character list

A signed-in slot on the site's character list has a mode button on its tile too (and a picker
when the account has several characters; the default is the top of the list, the most recently
played). It starts minimal mode without the game page ever loading: the slot gets a minimal
character, then `OwnConnections.connect` finds it in the account's list, asks for a ticket from
the list page (which already sent its fingerprint) and connects. The account's names come from the
page's own `/api/characters` answer (`SiteAccount.characterNames`).

### The page entering the game (the race)

The page asks for its own ticket and connects by itself, and it reconnects on its own when its
socket closes (its log: "reconnect ticket failed (attempt 0/24)"). A ticket of ours while the page
is entering raced those: one side took the character from the other midway, and the tile said
minimal while the page held the session. So when the page is on `/game` and its socket isn't in
the game yet (`SiteAccess.isEnteringGame`), minimal mode first **cancels the page's entry**
(`leaveGame`: the page loads the character list instead; the character stays in the world), then
asks for the ticket. The tile shows "Connecting…" from the click on. A ticket refused because the
last session is still being saved is asked again for up to 10 s (the same click).

Not checked in the game (can't enter it): that the page's reconnect really was the thief, and that
the site accepts a ticket right after the page leaves `/game`; the cancel plus the retry cover both.

### When the site wants its own page

A `challengeRequired`/Turnstile answer to the ticket, or no fingerprint seen from the page yet
(`NeedsSiteError`), ends the connection as failed with `needsSite`; the window puts the character
back in regular mode, which shows the slot's page, and the player continues there. Nothing fails
silently.

## Slot lifecycle

```
            ┌────────── sign out ─────────────────────────────────────────────┐
            ▼                                                                 │
  empty ─► signing-in ─► choosing-character ─┬─ regular ─► in-game (page) ────┤
           (site view)    (site view)        │        ▲  │                    │
                                             │  switch│  │switch              │
                                             │        │  ▼                    │
                                             └─ minimal ─► connecting ─► in-game (own socket)

  taken over (4000–4002):
    by our own switch    → expected, no message
    by anything else     → "Played elsewhere", no reconnect; [Enter again] on the tile
  other close            → disconnected → [Reconnect]
```

The window sees only `{ state, mode, character, snapshot }` per slot.

## Switching a character that is in the game

The game allows one connection per character, and the newer one wins. So a switch is simply
"connect the other way". The server closes the old connection, and the character stays.

**Regular → minimal** (one click: Switch on the tile)

1. `OwnConnections.connect` asks for a ticket through the slot's page and connects. The server
   closes the page's socket.
2. The `GameSession` keeps its state across the switch, since only the source changes. Session
   stats don't reset.
3. The page now shows "taken over" (the site moves it to `/characters?…` by itself). Once our
   socket is in the game, the view is closed entirely: the window stops listing it
   (`gameViewAreas`), and it frees about 1 GB per character. It opens again on the character
   select when it's needed: Reconnect got no ticket without it, or switching back. No "Keep warm"
   setting: [minimal-mode.md](minimal-mode.md).

**Minimal → regular** (one click: Switch on the tile)

1. The slot's site view shows in its pane. Closed in minimal mode, it opens again on the
   character list (a few seconds).
2. With our socket in the game, `OwnConnections.handBack` asks for one ticket through that page
   (`POST /api/game-tickets`), writes the site's own handover and loads `/game`
   (`toHandoverScript`, `SiteAccess.enterGame`). Nothing is clicked in the page.
3. The page connects and sends its own `authenticate`, and the server closes our socket with
   4000–4002. That's expected, because we asked for the switch. `PageTapSource` takes over feeding
   the same `GameSession`.

The handover is `sessionStorage['tibia-web.admission-handover']` = `{ admission, at }`, what the
site writes before it reloads into `/game`: the game reads it once on loading, removes it, drops
it when `at` is older than 60 s, and uses `admission` (the ticket's answer) as is. Its `/game`
route only asks for an admission. It's written as the old page unloads, so that page can't take it.

The click is not finished for the player, who then clicks Play as before, when: the ticket is
refused (the site's check included), the page is already entering, it isn't in the game after
20 s, or the player switched to minimal again. Each is a warning in the log. It's asked once,
never retried. A character our socket doesn't hold (connecting, played elsewhere, disconnected)
is not sent in either: a mode switch doesn't take it from somewhere else.

Not checked in the game yet: that the page enters with a handover it didn't write, and that the
server accepts its ticket.

## Reconnect in minimal mode

One click (Reconnect on the tile): a new ticket, then connect. Tickets are single-use, so every
connection asks for a new one. It's asked for with the slot's page still closed; the page opens
again only if the site refuses one, never for a network error ([minimal-mode.md](minimal-mode.md),
"Reconnect without the page"). A socket that stops answering pings is closed after 15–20 s, so the
tile offers Reconnect; nothing reconnects by itself.

## Closing the app

- Closing is not a logout. Sockets close, and the characters stay in the world, as after a
  takeover.
- `logout { keepHunting, keepTraining }` is sent only when the player chose Log out for that
  character.
