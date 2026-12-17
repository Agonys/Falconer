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
- **Tables for the same rule with many values**: `it.each` with named rows
  (`'$percent percent is $step'`), not one test per value.
- Stores are classes, exported alongside their app-wide instance, so a test makes a fresh one:
  `new Workspace(slots)`, `new Arrangement()`.
- Import with `@renderer/…` for the code under test and `@tests/…` for support files.
- Fixtures copy only the game's shapes, with made-up names and numbers.
