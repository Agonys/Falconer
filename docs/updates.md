# Updates

Decided 2026-12-10.

## On start: an update window

The app starts with a small window of its own, before the main window. It is a `BrowserWindow`
the main process shows first, not a separate program.

1. It checks for a new release, with a time limit (`UPDATE_CHECK_TIMEOUT_MS`, ~3 s).
2. **Up to date, check failed or timed out:** it closes, and the main window opens on its own.
   No "Open" button to click every day.
3. **Update available:** download progress, then **Update & restart**, and a **Later** button.
4. **Required update:** the release says a minimum version, and the installed one is older.
   "Later" isn't offered. Use this only when an old version can't play any more (e.g. the game's code changed shape and the version extractor needs a fix, see
   `protocol-at-runtime.md`).

Why check before the main window opens: nothing is connected yet, so restarting costs nothing.
After start, an update means reconnecting up to 4 characters.

### Built so far (B1)

`src/main/updates/`: `checkForUpdateOnStart` shows the update window (`update.html`, a page of
its own in the window build), asks electron-updater with a 3 s limit (`checkForUpdate`), logs
the outcome, opens the main window and then closes the update window (in that order: closing the
only window would quit the app). Closing the update window during the check quits. Running from
source skips the check. A found update is only logged until B2 adds the download.

From source, `FALCONER_UPDATE_WINDOW` shows the window anyway (the installed app ignores it):

- `FALCONER_UPDATE_WINDOW=check pnpm dev`: the real check against GitHub, through
  `dev-app-update.yml`, then the main window, as installed.
- `FALCONER_UPDATE_WINDOW=hold pnpm dev`: the window stays open with no check, to work on its
  design with hot reload. Closing it quits.

## While running: every 15 minutes

`UPDATE_CHECK_INTERVAL_MS = 15 * 60 * 1000`. A found update downloads in the background. The tile
row's ⇩ badge and Settings → About offer "Restart to update", as in Multiview. A required update
shows a banner that can't be dismissed, but it still doesn't restart by itself: the player
chooses when.

## How

`electron-updater`, as in Multiview: GitHub releases, `latest.yml` / `latest-linux.yml`. It
downloads, then swaps the files on quit, for both the AppImage and the Windows installer. The
minimum version is a field we add to the release metadata. The update window reads it before
offering "Later".
