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

Blank lines group what belongs together:

- A guard sits right under the value it checks, with no blank line between them.
- A `return` with a value always has a blank line before it, unless the line above only builds
  that value. A bare `return;` stays right under the line before it.

```ts
export function getView(viewId: string): ViewDefinition {
  const view = VIEWS.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Unknown view ${viewId}`);

  return view;
}
```

An `if` whose body is one short statement stays on one line without braces
(`if (!view) throw …;`, `if (!focused) return;`). When it doesn't fit in one line (100
characters), it gets braces instead of wrapping the body onto the next line.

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

## Styling

Tailwind v4, utility classes in the markup; no `<style>` blocks in components.

- Tokens live in `@theme` in `src/renderer/src/app.css`: colours (`bg-surface`, `text-ink-muted`,
  `border-line`, `text-focus`, `bg-health-full`…) and named sizes (`w-rail`, `h-tile-row`,
  `p-pane-gap`). Add a token there rather than repeating an arbitrary value.
- Styles that aren't one element's (base rules, scrollbars, striped placeholders) go in `app.css`
  as `@layer base` rules or `@utility`.
- A state that changes a colour picks one class (`isFocused ? 'border-focus' : 'border-line'`),
  never two of the same property: Tailwind's order, not the markup's, would decide.
- Tiles and panes are size containers: `@max-[280px]/tile:hidden`, `@max-[520px]:p-2.5`.

## Folders

Inside the window, import across folders with the `@renderer/` alias (`@renderer/stores/workspace.svelte`), and with `./` only within the same folder; never `../`.

| Folder                          | What                                                                                                                                                                                                                               |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/main/`                     | Electron main process: single instance, the window                                                                                                                                                                                 |
| `src/preload/`                  | `window.falconer`, the bridge to the window (empty for now)                                                                                                                                                                        |
| `src/renderer/`                 | The window: Svelte 5                                                                                                                                                                                                               |
| `src/renderer/src/shell/`       | The window's frame, by area: `topBar/` (tile row, tiles, layout picker), `rail/` (rail, its groups, party panel), `panes/` (pane grid, pane, idle slot and page placeholders), `settings/` (settings window). See `docs/layout.md` |
| `src/renderer/src/screens/`     | What a pane shows for a view (Session, Hunt, placeholders). Becomes `features/*/ui` later                                                                                                                                          |
| `src/renderer/src/components/`  | Generic building blocks with no app state (`VitalBar`)                                                                                                                                                                             |
| `src/renderer/src/stores/`      | `$state` stores: `workspace` (slots, panes, focus, modes), `arrangement` (drags, Alt), `settings`                                                                                                                                  |
| `src/renderer/src/definitions/` | Fixed lists: `layouts`, `views` (stands in for feature manifests), `settings`                                                                                                                                                      |
| `src/renderer/src/types/`       | Shared types, one file per subject: `character`, `slot`, `view`, `layout`, `settings`                                                                                                                                              |
| `src/renderer/src/game/`        | The game's own rules: vocation abbreviations, health colour thresholds                                                                                                                                                             |
| `src/renderer/src/utils/`       | Small pure helpers (`formatCompactNumber`)                                                                                                                                                                                         |
| `src/renderer/src/fixtures/`    | Fake data for the prototype (`createFixtureSlots`)                                                                                                                                                                                 |
| `src/renderer/src/assets/`      | Images bundled into the window: `falconer-logo.svg` (full logo), `falconer-mark.svg` (the shield alone, for the collapsed rail)                                                                                                    |
