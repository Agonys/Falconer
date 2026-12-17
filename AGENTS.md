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
  commit: feature → minor, tweak or fix → patch, big restructure → major.

## Code style

Biome formats and lints. Beyond that: full, descriptive names (no abbreviations, no one-letter
variables), small functions, early returns, one main function or class per file named after the
file, tunable numbers with the unit in the name (`POLL_MS`), lines up to 100 characters.

- A guard sits right under the value it checks, with no blank line between them.
- A `return` with a value has a blank line before it, unless the line above only builds that
  value. A bare `return;` stays right under the line before it.
- An `if` whose body is one short statement stays on one line without braces
  (`if (!view) throw …;`). A body that does work gets braces once the line is long or only just
  fits; never a wrapped body. Guards side by side take the same form.

```ts
export function getView(viewId: string): ViewDefinition {
  const view = VIEWS.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Unknown view ${viewId}`);

  return view;
}
```

**Styling:** Tailwind utility classes in the markup, no `<style>` blocks. Tokens (colours, named
sizes) live in `@theme` in `src/renderer/src/app.css`: add one there rather than repeating an
arbitrary value; shared rules go there as `@layer base` or `@utility`. A state that changes a
colour picks one class, never two of the same property. Tiles and panes are size containers
(`@max-[280px]/tile:hidden`).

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
  gets. **No `Co-Authored-By` line**, ever.
- The repo is public: never commit the game's code (scripts, chunks, saved frames), message
  recordings, `docs/protocol/`, or anything from the game's pictures (`<userData>/library/`).

## Read when you need it

- [docs/folders.md](docs/folders.md): where everything is, layers and import aliases.
- [docs/guides/running-the-app.md](docs/guides/running-the-app.md): **before running the app**
  (Xvfb, never on the user's screen unasked; checks in the game).
- [docs/guides/testing.md](docs/guides/testing.md): before writing tests.
- [docs/guides/logging.md](docs/guides/logging.md): what to log and at which level.
- [docs/guides/ipc.md](docs/guides/ipc.md): adding a channel between the window and main.
- [docs/guides/game-messages.md](docs/guides/game-messages.md): recording and reading the game's
  messages before writing a handler.
