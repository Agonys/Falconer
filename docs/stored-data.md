# Stored data

The files in the data folder, and what keeps them from being lost. Code: `src/main/stores/`.

## Never written over

`workspace.json`, `settings.json`, `window-spots.json` (`JsonFileStore`) and, under it, every other
file (`BackedUpJsonFile`):

- `<file>.bak` holds what the file held before its last change. A save that changes nothing
  writes nothing.
- A file that can't be read (not JSON, or not the shape expected) is renamed to
  `<file>.unreadable-<time>` and the `.bak` is used, else the defaults. This is checked again
  before each write, so a file damaged while the app runs is kept too. If it can't be renamed,
  nothing is written.
- A write goes to `<file>.tmp`, is synced to disk, then renamed over the file.
- A missing file is also taken from its copy, so starting over means deleting both.

`JsonFileStore` also copies the file to `<file>.original-<hash>` before a save can change what it
held: when it has an older (or newer) version, or when the sanitiser drops or changes a value. The
name comes from the content, so the same original is copied once. Nothing deletes these copies.

`changelog-seen.json` holds the newest changelog version the player has had shown
([updates.md](updates.md), "Changelog").

`kill-rates.json` holds, per character name and hunt, the time counted and the kills by species, and the measured
route laps
([minimal-mode/route.md](minimal-mode/route.md)). A hunt that is wrong goes alone.

## Versions

`workspace.json` and `settings.json` have a `version` field; a file without one is version 0. To
rename or move a key, add a step to that file's list in `migrations.ts`: it runs before the
sanitiser. `window-spots.json` has no list, so no field.

A default that changes for new installs only needs both: a migration for the files there are, and
`writeFirstSettings` for players with none (it saves `settings.json` on the first start without
one, from `workspace.json` telling whether the app ran before).

The sanitiser drops only what is wrong where it can: one bad tracked monster goes alone.

## The Market screen's place

`marketSpots` in `workspace.json` is kept by character id: the tabs and the item its minimal
Market screen was left on. A spot that is wrong goes alone.

`marketFavorites`, beside it, holds by character id the items starred in that screen (null:
Huntera Coins). It is Falconer's own list: the game's page keeps another in its `localStorage`,
which isn't read or written. A list that is wrong goes alone.

## Tracked monsters

`trackedMonsters` in `workspace.json` is kept by character name. Files up to 0.70 kept it by slot
(`character-slot-1`): such a list stays until a character with no list of its own enters that slot,
and becomes theirs.
