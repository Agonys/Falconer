# Commands

Every script in `package.json`. A test fails when one is missing here. What to run while
working, in order of cost: `pnpm vitest run <file>` (about 1 s), `pnpm typecheck` (7 s),
`pnpm check` (typecheck, lint, tests and a build; once, before hand-off).

## Everyday

- `pnpm dev`: the app with hot reload, on the user's display.
- `pnpm build`: into `out/`. `pnpm start` runs the built app, also on the user's display.
- `pnpm typecheck`: `tsc` for the node side, `svelte-check` for the window (warnings fail it).
- `pnpm lint`: Biome. `pnpm format` also fixes what it can, Markdown included (it pads tables).
- `pnpm test`: all tests once. `pnpm test:watch` reruns on change. One file or folder:
  `pnpm vitest run tests/main/views`.
- `pnpm check`: typecheck, lint, test and build in one. Warnings fail it.

## Looking at the app and the game

- `pnpm run:headless [--port 9333] [--data-dir <dir>]`: the built app on a virtual display with a
  fresh data folder and the DevTools port open; builds first if `out/` is stale. Runs until
  stopped. It is the only safe way to start the app ([running-the-app.md](running-the-app.md)).
- `pnpm page list | eval '<expression>'`: reads the running app's pages over the DevTools port
  (`--port` or `FALCONER_DEBUG_PORT` required; `--match`, `--first`, `--file`). Read only: nothing that sends a game message.
- `pnpm protocol [--json]`: the live game's version, mask key and message tables.
- `pnpm find-in-game <text> [--around 400]`: the game's script chunks that contain a text, saved
  outside the repo. Never copy what it saves into the repo (it is public).
- `pnpm message-catalog [--from <folder>] [--offline]`: builds the local catalog of recorded
  messages in `docs/protocol/` (`messages.md` is tracked, `messages.html` is not). Only on request.
- `pnpm find-message <type>`: one message's sections from that catalog; with a part of a name, the
  matching types. Prefer it to reading the catalog ([game-messages.md](game-messages.md)).

## Measuring

- `pnpm session-cost --list | <session id>`: what a Claude Code session cost, the first prompt before
  its first change to the repo, the whole first prompt and the whole session: calls, reads, docs read,
  tokens ([orchestrator.md](orchestrator.md)).

## Commits and merging

- `pnpm maintainer-setup`: once per clone, for maintainers. From then on git refuses a commit whose
  message breaks the rules of AGENTS.md ("Git workflow"), in every worktree whose branch has
  `.githooks/`. Outside contributors, who have no tickets, don't run it. It is off again with
  `git config --unset core.hooksPath`.
- `pnpm merge-pr <number>`: what merging one of our own pull requests would do; nothing changes.
  With `--merge`, only after the user's yes, it does it: updates the branch from its base, runs
  `pnpm check`, pushes, merges and deletes the branch. Run it in a checkout of the branch with
  nothing uncommitted. Into `main` it squashes under the title plus the number and sets the version
  from the title (`feat` → minor, others, `improve` too, → patch, `--major` by hand); into `release/<version>` it
  squashes with no version; a release branch into `main` it rebase-merges and sets the version once.
  Setting the version writes the changelog's lines too ([updates.md](../updates.md))
  ([packaging.md](../packaging.md), "Release branches"). It refuses an outside contributor's pull
  request.

## Hooks

- `scripts/modelChoiceHook.mts`: not run by hand; Claude Code runs it before every agent start and
  blocks a model or effort outside the list ([orchestrator.md](orchestrator.md)).
- `scripts/toolCallHook.mts`: not run by hand; Claude Code runs it before every shell command and
  file read. It refuses searches from the repo root, the whole message catalog, the app on the
  user's screen and kills by name, and asks before a change to the user's running app. What to do
  instead is in its answer. Its rules: `scripts/checkToolCall.mts`.
- `.githooks/commit-msg`: not run by hand; git runs it on every commit after `pnpm
  maintainer-setup`. It asks for the model's name only from an agent. Its rules:
  `scripts/checkCommitMessage.mts`.
- `scripts/contextSizeHook.mts`: not run by hand; Claude Code runs it on every message and warns
  an orchestrator thread whose context is past 150k, so it hands over to a new one ([orchestrator.md](orchestrator.md)).

## Packaging and releases (ask the user first)

- `pnpm dist`: the Windows installer into `release/`. `pnpm dist:linux`: the AppImage.
- `node scripts/printUpcomingVersion.mts <branch>`: not run by hand; the Build workflow names a
  test build with it.
- `pnpm release [--test] [--dry-run]`: builds and publishes a GitHub release. Publishing, `-test`
  ones too, needs the user's yes ([packaging.md](../packaging.md)).
- `postinstall`: installs Electron's binary; runs by itself after `pnpm install`.
