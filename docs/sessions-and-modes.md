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
2. The player picks a character and clicks Play.
   - **Regular:** the page goes into `/game` as usual. `PageTapSource` attaches.
   - **Minimal:** we stop the navigation to `/game` and read the ticket the page just got
     (sessionStorage `tibia-web.admission-handover`), so the heavy game page never loads. Then
     `OwnSocketSource` connects. If stopping the navigation turns out to be unreliable (open
     question 1), let the page enter and take over at once with our own ticket (below): the
     same thing the eco-mode app does.

## Asking for a ticket ourselves

`TicketService.request(slot, characterId)`, run only from a click of the player (Switch, Reconnect):

- `POST /api/game-tickets { characterId }` through `session.fromPartition('persist:slot-N').fetch`.
  That's the partition's own cookie (`tw_session`) and Chromium's own network stack, so the
  request looks like the page's.
- `x-device-fp`: the site's code builds it in the page and adds it to every `/api/*` call. We
  record the latest value per partition with `webRequest.onBeforeSendHeaders` (filter
  `https://huntera.com.br/api/*`) and send the same one. Nothing is faked, and the value comes
  from this machine's real page.
- `challengeRequired` (Turnstile) or a missing fingerprint (no page loaded yet in this run):
  show the site view in its pane, and the player clicks Play there. That's the normal path
  above.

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

1. `TicketService.request` → `OwnSocketSource` connects. The server closes the page's socket.
2. The `GameSession` keeps its state across the switch, since only the source changes. Session
   stats don't reset.
3. The page now shows "taken over" (the site moves it to `/characters?…` by itself). Once our
   socket is in the game, the view is closed entirely: the window stops listing it
   (`gameViewAreas`), and it frees about 1 GB per character. It opens again on the character
   select when it's needed: our socket closed (Reconnect asks it for a ticket, and waits for it
   to load), or switching back. Always: no "Keep warm" setting (decided 2026-12-15).

**Minimal → regular** (one click: Switch on the tile)

1. Show the slot's site view in its pane.
   It opens again on the character select (a few seconds). The player clicks Play.
2. The page connects, and the server closes our socket with 4000–4002. That's expected, because
   we asked for the switch. `PageTapSource` takes over feeding the same `GameSession`.

The second click (enter/Play in the page) is the player's own click in the game's page. We don't
click in the page for them.

Possible later: make minimal → regular one click by asking for the ticket ourselves and handing
it to the page through the same sessionStorage handover. Only if the page accepts a handover it
didn't write. Check before building.

## Keeping the page warm

Decided 2026-12-15: no setting. While our socket has the character in the game, the slot's page is
always closed, and opens again on the character list when needed
([minimal-mode.md](minimal-mode.md)).

## Reconnect in minimal mode

One click (Reconnect on the tile): a new ticket, then connect. Tickets are single-use, so every
connection asks for a new one. For now the ticket comes from the slot's page, reopened for it
([minimal-mode.md](minimal-mode.md)); `TicketService` (E5) would ask without it.

## Closing the app

- Closing is not a logout. Sockets close, and the characters stay in the world, as after a
  takeover.
- `logout { keepHunting, keepTraining }` is sent only when the player chose Log out for that
  character.
