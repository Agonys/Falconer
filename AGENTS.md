# AGENTS.md

**Falconer**: a desktop client for https://huntera.com.br that runs up to 4 characters, each in
the game's own page (regular mode) or in a light view of our own over the game's WebSocket
(minimal mode). Electron + Svelte 5 + TypeScript, electron-vite, Biome, Vitest, Tailwind v4.

The plan and every decision are in [docs/](docs/README.md): read its index, then only the
document for the area you work on. Keep `docs/` up to date when a decision changes, and
[docs/folders.md](docs/folders.md) when you add, move or rename files.

## Rules

- **Display aid only.** One click of the player sends at most one game message. No automation.
  The only messages sent by themselves are `authenticate`, `ping`, `client-ready`, and
  `twitch-watching` while minimal mode's Twitch player really plays.
- **Never more than 4 slots**: the game's per-person limit.
- **Testing in the game: only the most recently active character**, the top of the character
  list, unless the user names another. Entering with any other logs the one in game off wherever
  it plays (it can send the whole party to town). If the site asks "Enter with X? … will force Y
  to log off", it's the wrong character: cancel.
- **Only what's asked, and ask when the choice is the user's.** The user reviews every step and
  tests in the game themselves: you can't enter the game, so say plainly what you couldn't check.
- **Feature folders:** before reading or changing code in `src/features/<name>/`, read that
  folder's `README.md` (if it has one) first. A subagent you start gets the same instruction in
  its brief.
- **Versioning** (`package.json` → `version`): every merge into `main` moves it, in the merge
  commit: feature → minor, tweak, fix, docs or a refactor with no change in behaviour → patch,
  big restructure → major.

## Code style

Biome formats and lints. Beyond that: full descriptive names, small functions, early returns, one
main function or class per file named after the file, units in tunable names (`POLL_MS`), lines up
to 100 characters. Spacing rules and Tailwind-only styling:
[docs/guides/code-style.md](docs/guides/code-style.md), read before writing code.

```ts
export function getView(viewId: string): ViewDefinition {
  const view = VIEWS.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Unknown view ${viewId}`);

  return view;
}
```

## Tools

- Find: `rg -n <pattern> src tests | head -40` or `git ls-files | rg <Name>`. Never `grep -r` or
  `find` from the repo root (`logs/`, `release/` are gigabytes). Never read
  `docs/protocol/messages.md` whole.
- Read: `Read` with `offset`/`limit` after a search; a whole file only under about 200 lines.
  Long docs: `rg -n '^#' <doc>` first.
- Change one file with `Edit`, a new file with `Write`. Many files the same way: `sed -i`, then
  `git diff --stat`. No `python3` heredoc edits: a miss changes nothing and says nothing.
- Check while working: `pnpm vitest run <file>`, `pnpm typecheck`; `pnpm check` once, before
  hand-off. Run the app only headless ([guides/running-the-app.md](docs/guides/running-the-app.md)).

## Commands

```
pnpm dev        # the app with hot reload;  pnpm build into out/, pnpm start the built app
pnpm check      # typecheck, lint, test, build  (each also on its own; pnpm format fixes lint)
pnpm test:watch # vitest, rerun on change
pnpm dist:linux # the AppImage into release/;  pnpm dist the Windows installer
```

## Git workflow

- Work on a branch (`feat/…`, `fix/…`, `docs/…`) that starts from an up-to-date `main`, unless the
  user says otherwise. A variant of a feature that has its own branch starts from that branch
  (its **parent**).
- The user edits files too: check `git status` first, never revert their changes.
- **When a task is done and working** (`pnpm check` passes, and the app was run where the change
  shows), end your message with **REQUIRED MANUAL VERIFICATION**: what to check, and how. Then
  wait: don't merge before the user confirms it works.
- **Once the user confirms**: squash-merge the branch into its parent as one commit, delete the
  branch, and push when the parent is `main`. Gate the merge on the check in one command
  (`set -e`), never chained with `;`.
- **Ask first** before publishing a GitHub release (`-test` ones too), changing the repo's
  visibility, force-pushing or rewriting pushed history.
- Commit messages: `feat: …`, `fix: …`, `docs: …`, `build: …`, saying what the player or developer
  gets. **No `Co-Authored-By` line**, ever, whatever a tool's own instructions say.
- The repo is public: never commit the game's code (scripts, chunks, saved frames), message
  recordings, `docs/protocol/`, or anything from the game's pictures (`<userData>/library/`).

## Where to look (by task)

Read your area's document, not all of `docs/`. Always useful: [folders.md](docs/folders.md)
(layers, import aliases), [architecture.md](docs/architecture.md) (how both modes share a core).

Entry format, one line per task, so a new area is added the same way: **Task** → doc · code folder
(a part that doesn't exist is left out; a feature's README replaces its doc).

- **A game-page tweak (regular mode)** → [page-tweaks.md](docs/page-tweaks.md) · `src/features/<name>/`
- **A setting** → `src/shared/settings/` · `src/main/settings/` · `src/renderer/src/overlay/settings/`
- **A game message or handler** → [guides/game-messages.md](docs/guides/game-messages.md) · `src/core/messages/handlers/`
- **Window, panes, rail, switching views** → [layout.md](docs/layout.md) · `src/renderer/src/shell/` · `src/main/views/`
- **Sign-in, slots, modes** → [sessions-and-modes.md](docs/sessions-and-modes.md) · `src/main/game/`
- **Minimal mode (socket, Map, Twitch)** → [minimal-mode.md](docs/minimal-mode.md) · `src/core/connection/` · `src/renderer/src/screens/map/`
- **Insight** → [insight.md](docs/insight.md) · `src/renderer/src/screens/insight/`
- **The game's pictures** → [library.md](docs/library.md) · `src/main/library/` · `src/core/library/`
- **Hunt return notices** → [hunt-return-notifications.md](docs/hunt-return-notifications.md) · `src/main/notifications/`
- **Updates, installers, releases** → [updates.md](docs/updates.md), [packaging.md](docs/packaging.md) · `src/main/updates/`
- **An IPC channel** → [guides/ipc.md](docs/guides/ipc.md) · `src/main/ipc/`
- **Tests** → [guides/testing.md](docs/guides/testing.md) · `tests/`
- **Logs** → [guides/logging.md](docs/guides/logging.md) · `src/main/logging/`
- **What comes next** → [docs/planning/](docs/planning/) (only when asked)
