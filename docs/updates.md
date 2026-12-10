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

### How it's built (B1, B2)

`src/main/updates/`:

- `checkForUpdateOnStart` shows the update window (`update.html`, a page of its own in the
  window build) and asks electron-updater with a 3 s limit (`checkForUpdate`). Nothing new: it
  opens the main window, then closes the update window (in that order: closing the only window
  would quit the app).
- A newer version: `UpdateOffer` downloads it (progress in whole percents), then offers
  **Update & restart** (`quitAndInstall`) or **Later** (opens the app; the download goes on
  and installs when the app quits, `autoInstallOnAppQuit`). A failed download opens the app.
  **Update & restart** before the download ends is ignored.
- The update window talks to main over `update:state`, `update:later`, `update:install` and the
  `update:state-changed` event. Main answers those only from the update window, and the app
  window's channels only from the app window.
- Closing the update window (Alt+F4) quits. Running from source skips all of it.

From source, `FALCONER_UPDATE_WINDOW` shows the window anyway (the installed app ignores it):

- `FALCONER_UPDATE_WINDOW=check pnpm dev`: the real check against GitHub, through
  `dev-app-update.yml`, then the main window, as installed.
- `FALCONER_UPDATE_WINDOW=hold pnpm dev`, `=hold:downloading`, `=hold:ready`: the window stays
  open in that state with a sample version, to work on its design with hot reload. Its buttons
  only log. Closing it quits.

### Test releases

`pnpm release --test` publishes `<version>-test.<n>` as a GitHub prerelease. Only copies whose
own version has `-test` update to it (electron-updater allows prereleases when the installed
version is one); normal installs read GitHub's latest release, which skips prereleases.

To try an update: build an older test copy with
`pnpm dist:linux -c.extraMetadata.version=<version>-test.0`, keep the AppImage aside, publish
`pnpm release --test`, start the copy. Tried 2026-12-11 with `0.2.0-test.0` → `0.2.0-test.1`:
the AppImage downloaded only the changed blocks (217 KB of 120 MB), **Update & restart** started
`test.1`, **Later** opened the app and the next start was `test.1`.

Testing in a virtual display (`xvfb-run`) on a Wayland desktop: unset `WAYLAND_DISPLAY` and
`XDG_SESSION_TYPE`, or Electron opens its windows on the real desktop.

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
