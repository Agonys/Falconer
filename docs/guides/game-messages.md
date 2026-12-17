# Learning the game's messages

Handlers are written from real messages, never guessed:

- `pnpm protocol` prints what the live client has built in now (`--json` for the tables).
- **Settings → Dev mode → Record game messages** writes every message of every game view, both
  ways, to `logs/messages/messages-<time>.jsonl` (`main/game/MessageRecorder.ts`, fed by the page
  tap and our own sockets). Secrets (tickets, tokens…) keep only their length; past 300 of one
  type in a recording, 1 in 25 is kept, except in the 30 s after a view's `authenticate`. The
  recordings hold account data: they stay in `logs/`, never in the repo.
- **`pnpm message-catalog`** (`--from`, `--offline`) turns them into `docs/protocol/messages.md`
  and a page to browse, `docs/protocol/messages.html`: per message, how often and in how many
  views it was seen, its fields as a type (`?` when not always there), the server messages that
  came within 1.5 s of each client one, and what the live game has that no recording holds yet.
  Examples are masked (`<player>`, `<account>`, `<text, N chars>`), and `docs/protocol/messages.md` is in git (so a worktree has it); the page is not. Read it with
  `pnpm find-message <type>`, never by hand-editing: regenerate it with `pnpm message-catalog`,
  only when the user asks, and read its diff for personal data before committing. The recordings
  stay in `logs/`, never in git. Handlers are written against it.
- `pnpm find-in-game <text>` (`--around 400`) lists the site's script chunks holding `<text>`,
  saved outside the repo.
- `src/core/` has the handlers for many messages already (`src/core/messages/handlers/`).
- A message nobody handles is counted in `SessionState.unhandledCounts`.
