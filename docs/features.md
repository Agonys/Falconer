# Layers and features

The code is in **layers**, by process: `src/core/` (game logic), `src/main/`,
`src/renderer/`, `src/shared/` ([folders.md](folders.md), [architecture.md](architecture.md)).
What one game area does (depot, bosses, guild, prey…) has **one folder per area in each layer
that needs one, named the same**: `src/core/guild/`, `src/renderer/src/screens/guild/`. A new
part of an area goes in its layer folder, not in `src/features/`.

`src/features/<name>/` is for **page tweaks and their own parts**: everything one change to the
game's page needs, in every process it touches. A tweak whose code outside `page/` is still in
the layers moves it into its folder only where a task already touches it, as its own commit in
the same branch (move, then change), so review and blame stay readable.

There is no wrapper that defines a feature, no manifest and no registry. A feature is a
structure: fixed folders, fixed entries, plain imports. A feature that needs something special
exports one more thing.

## Layout

Only the folders a feature needs exist. Window positions as the example:

```
src/features/windowPositions/
  README.md        what the player gets, where the code is, exports, depends on (below)
  shared/          types and constants more than one part uses (WindowSpot)
  main/            the Electron side (SavedWindowSpots, isWindowSpotSave, sanitizeWindowSpots)
  page/            the game page's side (WindowPositionsController, PageWindowSpots)
  renderer/        the window's Svelte side: a settings page, a screen (none here)
tests/features/windowPositions/<main|page|…>/    tests mirror the folders
```

Each part folder has an `index.ts`: the one file other code imports from it
(`@features/windowPositions/main`). It exports named things, and the importer picks what it needs.

- `page/`: controllers (`BaseController` subclasses) and what they share. `src/page/main.ts`
  imports them and lists them, with the dependencies each one takes.
- `main/`: the classes and functions main's start-up and the kernel files use (a store, a
  sanitiser, a handler). `src/main/index.ts` and the kernel files import them.
- `renderer/`: Svelte components the window uses (a settings page, a screen). The shell and the
  Settings dialog import them.
- `shared/`: types and constants for more than one part of the same feature. What other features
  or the kernel also use stays in `src/shared/`.

## Imports

- **An importer takes only the entry of its own process.** Main and IPC code import a feature's
  `main`, the page script imports `page`, the window imports `renderer`. `shared` may be
  imported by any process that may run them. Never a `page` entry from main, never a `renderer`
  entry from main, never a path past an `index.ts`.
- **This covers the kernel too:** a kernel file may import the matching entry of a feature, so a
  feature the kernel must know about (window positions: the stores, the page script) works with
  thin imports. No injection from the composition roots for now.
- **Inside a feature** a part imports itself and `shared/`, never another part. It takes its own
  `shared/` through the entry (`@features/<name>/shared`), not a relative path. A test may import
  a file inside its part directly, to test an internal.
- **`src/shared/` and `src/core/` may not import features,** except `src/shared/` taking a
  feature's `shared` entry (`@features/<name>/shared`, types and constants): Biome allows that
  one import and flags the rest.
- **The alias `@features/` is declared in four places** (`electron.vite.config.mts`,
  `vitest.config.mts`, `tsconfig.node.json`, `tsconfig.web.json`); a new alias goes in all four.
- A part exports whatever another process or part needs, helpers included
  (`isRememberedWindow` from `windowPositions/shared`); the README's `## Exports` lists it.
- **Features don't import each other.** When two really must talk, the kernel declares a typed
  port or event in `src/shared/`, one feature emits it and the other subscribes, and both READMEs
  list it. Not before the first real case.
- **`pnpm lint` enforces these** (`biome.json`, `overrides`, and the plugin
  `lint/noOtherFeature.grit`, which refuses another feature's entry, `shared` included).
  Tests aren't checked.

## README

One `README.md` per feature, written for a reader (or agent) who is about to change the code, and
read before reading or changing it (AGENTS.md). A list, not a table (Biome pads tables). These
headings, in this order; a test checks the first four exist:

- `## What the player gets`: what it does, in the player's words, and when it is on (mode,
  setting).
- `## Where the code is`: by part: the folder and its main files, one line each.
- `## Exports`: what each part's `index.ts` gives, and who imports it.
- `## Depends on`: kernel parts it uses (the page runtime, `GameViews`, a store) and the other
  features' ports, if any; and the kernel files that import this feature.
- `## Owns` (optional): IPC channels, settings keys, game messages and files it reads or writes.
- `## Tests` (optional): where they are and what a failure there means.
- `## Notes` (optional): decisions, gotchas, what was tried and dropped.

The page tweaks' documents now live here, as their READMEs. `docs/page-tweaks.md` stays for the
page runtime they share.

## Game logic and actions

- Message handlers are in `src/core/messages/handlers/`, one per message type. They run in the
  main process, once per `GameSession`, the same in both modes, and keep what they read in
  `SessionState`. They only read: no handler and no timer sends a game message, but the few that
  send themselves (AGENTS.md "Rules").
- An action is something the player asked for with one click. The window invokes a typed IPC
  channel ([guides/ipc.md](guides/ipc.md)); main checks the request and sends **at most one
  message**: in minimal mode on our socket (from the area's
  `<Area>Service`), in regular mode through the game's
  page (the loot choices and a hunt's star). An action regular mode has no way for isn't shown
  there.

## Page tweaks (regular mode)

Changes inside a game view's page, carried over from Multiview one at a time
(Taskora, label `module-review`). They keep Multiview's pattern (`BaseController`, scan → enhance
once → sync, `domObserver`, guarded writes). A tweak belongs to a feature folder (`page/`).
`src/page/` is only the runtime they share. Tweaks no longer report data to the app: the tap does
that for every message.

## Settings

A setting is a type and defaults in `src/shared/settings/`, a sanitiser in `src/main/settings/`,
and a page under `src/renderer/src/overlay/settings/`. A feature that owns one lists it under
`## Owns`. Settings are written by hand for now; building them from the features is not planned.

## Views must fit a quarter pane

Every `renderer/` screen is shown in a pane that can be a quarter of the window (~640×360 on
1440p). Size it with container queries on the pane, never on the window ([layout.md](layout.md)).
Tailwind reads `src/features/` through the `@source` line in `src/renderer/src/app.css`: without it
a class used only there is never built.
