# Open questions

To check against the real game (read-only, with recorded messages,
[guides/game-messages.md](../guides/game-messages.md)) before the step that needs them.

## Open

- **1.** Does going into `/game` always trigger a `will-navigate` we can stop, with the handover
  in sessionStorage by then? First entry in minimal mode without loading the game page. Fallback:
  let it enter, then take over. (E3)
- **2.** How long is a ticket valid? (Single-use is assumed.) Capture-then-connect timing. (E3)
- **4.** Does `webContents.debugger` keep working while DevTools are open on the same view? The
  tap must not break while we debug.
- **6.** Does the server see any difference between our socket and the page's (handshake headers,
  `clientVersion`, `client-ready` timing)? Minimal mode should look like the page.
- **10.** Does the page accept a sessionStorage handover it didn't write? A one-click switch back
  to regular. (Later)
- **11.** How long does a character stay in the world after a plain disconnect (app closed,
  network lost)? What to tell the player when closing the app.

## Answered

- **3.** A socket closed without `logout`: the character stays. "Your session was taken over by a
  newer login… your character is still in the world". The newer connection wins. (Another app's
  eco mode, seen by the user 2026-12-10.)
- **5.** Item icons: built on the player's machine from the game page's own files
  ([library.md](../library.md)).
- **7, 7b.** A ticket without the player clicking Play: yes, through the slot's page's own
  `fetch` with the `x-device-fp` it last sent ([minimal-mode.md](../minimal-mode.md)).
- **8.** The party panel is the game's party: the focused slot's (else the first slot in the
  game's), in the game's order; the character alone when solo. (Built in D4.)
- **9.** Keeping the game page warm in minimal mode: no, the page is always closed (decided
  2026-12-15).
- **12.** A view in a pane other than the focused one: focus the pane, then pick in the rail; two
  clicks, kept on purpose. (The user, 2026-12-11.)
