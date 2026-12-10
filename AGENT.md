# AGENT.md

Guide for agents working on **Falconer**: a desktop client for https://huntera.com.br that runs up
to 4 characters, each either in the game's own page (regular mode) or in a light view of our own
over the game's WebSocket (minimal mode). Electron + Svelte 5 + TypeScript, built by
electron-vite, checked by Biome.

The project is being set up step by step under the user's supervision. Add only what is asked.

The plan and every decision so far are in [docs/](docs/README.md). Read `docs/README.md`, then the
document for the area you work on. The next step to build is in `docs/steps.md`. Keep `docs/` up
to date when a decision changes.

## Rules

- **Display aid only.** One click of the player sends at most one game message. No automation.
- **Never more than 4 slots**: the game's per-person limit.
- **Don't sign in with the user's accounts to test.** Entering a character logs it out where it
  is being played.
- **Versioning** (`package.json` → `version`): feature → minor, tweak or fix → patch, big
  restructure → major.
- Keep this file up to date when you add, move or change files.

## Code style

Biome formats and lints (`pnpm format`, `pnpm lint`). Beyond that: full, descriptive names (no
abbreviations, no one-letter variables), small functions, early returns, one main function or
class per file named after the file, tunable numbers with the unit in the name (`POLL_MS`).

## Commands

```
pnpm dev        # the app with hot reload
pnpm build      # into out/
pnpm start      # the built app
pnpm typecheck  # tsc (node side) + svelte-check (window)
pnpm lint       # biome check;  pnpm format applies its fixes
pnpm check      # typecheck, lint, build
```

## Git workflow

- Work on a branch (`feat/…`, `fix/…`, `docs/…`), not on `main` unless the user says so.
- `pnpm check` must pass before a commit. Merge and push only when the user asks.
- The user edits files too: check `git status` first, never revert their changes.

## Folders

| Folder                     | What                                                                                                                                                                                                 |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/main/`                | Electron main process: single instance, the window                                                                                                                                                   |
| `src/preload/`             | `window.falconer`, the bridge to the window (empty for now)                                                                                                                                          |
| `src/renderer/`            | The window: Svelte 5                                                                                                                                                                                 |
| `src/renderer/src/shell/`  | Layout prototype (step C0), fake data only: `workspace.svelte.ts` (panes, focus, modes), `views.ts` (stands in for feature manifests), tiles, rail, panes, placeholder screens. See `docs/layout.md` |
| `src/renderer/src/assets/` | Images bundled into the window: `falconer-logo.svg` (full logo), `falconer-mark.svg` (the shield alone, for the collapsed rail)                                                                      |
