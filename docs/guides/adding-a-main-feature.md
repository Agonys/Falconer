# Adding a main-only feature

Something that runs in the Electron main process and has no screen of its own: notifications, a
store, a recorder, a log hook. It reads from sessions or the OS and acts on the app.

**Never:** import `@renderer/` or `@page/`, or send a game message other than the few that send
themselves (AGENTS.md "Rules"). No Electron in `src/core/`: logic that needs none belongs there.

## Files, in order

1. The logic as a class or function in `src/main/<area>/` (in `src/features/<name>/main/` only
   when it belongs to a page tweak, [features.md](../features.md)). One main class per file, named
   after the file.
   Copy `src/main/notifications/HuntReturnNotices.ts` (gathers events, then shows them).
2. In a feature folder, `index.ts`: what start-up and the kernel import.
3. **Wire it** where its collaborators exist: `src/main/index.ts` makes the stores, `Settings`,
   `CustomSounds` and the library; `src/main/views/createPageLayers.ts` makes what needs the game
   views and the sessions (`HuntReturnNotices` is made there). One line. It takes what it needs as
   constructor arguments; it doesn't reach for globals.
4. Its settings: [adding-a-setting.md](adding-a-setting.md). Something the window must ask or
   hear: [ipc.md](ipc.md).
5. Logging: [logging.md](logging.md): what to log and at which level.
6. In a feature folder, its `README.md` ([features.md](../features.md)).

## Test and check

- Unit tests in `tests/main/<area>/` (or `tests/features/<name>/main/`), with fakes for the
  clock, the stores and Electron objects. See `tests/main/notifications/HuntReturnNotices.test.ts`.
- Anything on a timer is tested with fake timers; anything that touches disk, through
  `JsonFileStore` and a temp folder.
- Run it headless ([running-the-app.md](running-the-app.md)) and read `logs/recent.log` for its
  lines.
