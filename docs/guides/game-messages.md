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
  Examples are masked (`<player>`, `<account>`, `<text, N chars>`), but the catalog stays local:
  `docs/protocol/` is gitignored. Handlers are written against it.
- `pnpm find-in-game <text>` (`--around 400`) lists the site's script chunks holding `<text>`,
  saved outside the repo.
- Light (`~/Workspace/huntera-light`) has the handlers for many messages already; its `core` is
  where ours came from. Its `docs/decisions/` explains the protocol (`protocol.md`), sign-in
  (`login.md`, `device-fingerprint.md`) and why connections live in main.
- A message nobody handles is counted in `SessionState.unhandledCounts`.
