# Adding a setting

A setting is saved in `settings.json`, shown in the Settings window, and (for a page tweak) sent to
every game view. It crosses three processes, so the pieces are in three places, written by hand.

**Never:** trust what is read from the file: it is edited by hand and by older versions, so every
value is checked and falls back to its default.

## Files, in order (copy `spellEffectOpacity`, a number 0–100)

1. **Type and default:** `src/shared/settings/AppSettings.ts`: the field on the right group
   (`gameViews`, notifications, …) and its value in `DEFAULT_APP_SETTINGS`. A setting with its own
   shape gets a file next to it (`lootColors.ts`, `topBarItems.ts`).
2. **Check:** the validator (`isSpellEffectOpacity` style) used by both
   `src/main/settings/isAppSettings.ts` (is the whole object valid?) and
   `src/main/settings/sanitizeAppSettings.ts` (keep the valid fields, default the rest).
3. **The page:** a tweak reads `settings.current.<field>` from `PageSettings`; main sends changes
   with `applySettings`, nothing to add.
4. **The window:** a row in the right page under `src/renderer/src/overlay/settings/`
   (`ToggleSetting`, `ChoiceSetting`, `RangeSetting` inside a `SettingRow`), calling the page's
   `onChange` with the new value.
5. **Needs a restart?** Add it to `src/shared/settings/restartSettings.ts`; the page then shows
   "Restart required".
6. The owning feature's README lists it under `## Owns`.

Renaming or moving a key needs a migration ([stored-data.md](../stored-data.md#versions)), or it
becomes its default.

## Test

- `tests/main/settings/isAppSettings.test.ts` and `sanitizeAppSettings.test.ts`: a valid value, an
  invalid one, a missing one.
- The consumer's own test, with `DEFAULT_APP_SETTINGS` and the field changed (see
  `tests/features/spellEffects/page/SpellEffectsController.test.ts`).
- The window row is checked in the app: `pnpm run:headless`, open Settings, flip it, read
  `settings.json` in the data folder.
