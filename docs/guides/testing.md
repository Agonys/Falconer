# Tests

Vitest. Tests live in `tests/`, mirroring `src/`: the tests for
`src/renderer/src/stores/workspace.svelte.ts` are in `tests/renderer/stores/workspace/`.

- **Only tests that can catch a bug in our logic.** No tests that repeat a data table (a list of
  layouts, vocation abbreviations), check a one-line wrapper around a library (`Intl`), a trivial
  setter or toggle, or a case that can't fail whatever the code does. Ask: what mistake would make
  this test fail?
- **One file per behaviour**, not per module: `setLayout.test.ts`, `focusSlot.test.ts`. A module
  with one behaviour gets one file named after it (`game/healthColor.test.ts`). No catch-all
  `app.test.ts` or smoke test.
- **`describe` names the function or situation, `it` says the outcome** in plain words, so the
  output reads as a spec: `swapSlots › when only one of them is on screen › shows the other one
  in that pane`.
- **Each test builds its own state** and checks one thing. No state shared between tests, no
  order between them.
- **Blank lines group by concept, as in the code**: setup and the action are one block. A single
  `expect` follows right under them; several `expect`s form their own block after a blank line.
- **Builders in `tests/<area>/support/`** give a valid default and take only the fields the test
  is about: `buildCharacter({ mode: 'minimal' })`, `buildSlot()`, `createTestWorkspace('grid')`.
- **Look for a helper before writing one**, and move one here once a second file needs it:
  - `tests/shared/support/`: the views' data: `createHuntSummary`, `createHuntMonster`,
    `createSheetItem`, `createItemStats`, `createActionCatalog`.
  - `tests/core/support/`: `startSession(messages)` (a `GameSession` and the `send` that feeds it),
    `FakeSocket`.
  - `tests/renderer/support/`: characters, party members, slots, the workspace, and
    `stubFalconerApi()` for `window.falconer`. The Route page's `createBestiaryRow` is in
    `tests/renderer/screens/hunt/support/`.
  - `tests/main/support/silentLogger.ts` replaces main's Logger; `tests/main/game/fakeGame.ts` is
    the site and the game for the `OwnConnections` tests.
  - `tests/support/`: `createTemporaryFolder()` (removed after the test), `watchLogger(Logger)`.
- **A test says the values it is about**, even where they equal a builder's default: a default may
  change, and hidden in it nobody sees what the test needs.
- **Settings and preferences start from the real defaults** (`DEFAULT_APP_SETTINGS`,
  `DEFAULT_WORKSPACE_PREFERENCES`) with one field changed. An input wrong in two ways still passes
  when one of the two checks is gone.
- **Tables for the same rule with many values**: `it.each` with named rows
  (`'$percent percent is $step'`), not one test per value.
- Stores are classes, exported alongside their app-wide instance, so a test makes a fresh one:
  `new Workspace(slots)`, `new Arrangement()`.
- Import with `@renderer/…` for the code under test and `@tests/…` for support files.
- Fixtures copy only the game's shapes, with made-up names and numbers.
