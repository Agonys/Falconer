# Updates

Decided 2026-12-10.

## On start: an update window

The app starts with a small window of its own, before the main window. It is a `BrowserWindow`
the main process shows first, not a separate program.

1. It checks for a new release, with a time limit (`UPDATE_CHECK_TIMEOUT_MS`, ~3 s).
2. **Up to date, check failed or timed out:** it closes, and the main window opens on its own.
   No "Open" button to click every day.
3. **Update available:** download progress, then **Update & restart**, and a **Later** button.

No required updates (dropped 2026-12-11): **Later** only puts an update off until the app quits,
since the downloaded version installs then. An old version can't outlive one session, so a
"minimum version" that hides **Later** would gain nothing.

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

### While running (B3)

- `BackgroundUpdates` owns the download, whichever check found it. On start, `UpdateOffer` waits
  on `BackgroundUpdates.download`, so after **Later** the download goes on and the main window
  shows it. Once the app is open it checks every 15 minutes, never while a download runs or one
  is ready; a failed download is retried at the next check.
- The tile row's badge (`UpdateBadge`) shows "⇩ 0.3.0 · 42%" while downloading and
  **Restart to update** when ready. Its click asks first (a native dialog: every game closes),
  then installs; "Later" there leaves it for quit.
- Main sends the status on `app:update-status-changed`; the window asks once on load with
  `app:update-status`, and restarts with `app:restart-to-update`.

From source, `FALCONER_UPDATE_BADGE=downloading pnpm dev` (or `=ready`) shows the badge with a
sample version; its restart asks, then only logs.

Tried 2026-12-11 with an AppImage `0.2.0-test.0` → `0.2.0-test.1`: a copy whose start check timed
out found `test.1` at its first running check, the badge counted up and turned into **Restart to
update**, and confirming started `test.1`. **Later** in the update window opened the main window
with the badge already offering the restart. The relaunch drops `--user-data-dir`, so it uses
the normal data folder.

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
row's ⇩ badge offers "Restart to update", as in Multiview; Settings → About will show it too
(C6). It never restarts by itself: the player chooses when.

## How

`electron-updater`, as in Multiview: GitHub releases, `latest.yml` / `latest-linux.yml`. It
downloads, then swaps the files on quit, for both the AppImage and the Windows installer.
