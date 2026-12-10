# Packaging

electron-builder turns the built `out/` into an installable app (step A7). The config is
`electron-builder.config.mjs`; icons and installer scripts are in `build/`.

| Command           | Builds                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `pnpm dist:linux` | `release/Falconer.AppImage`, `latest-linux.yml`                                          |
| `pnpm dist`       | `release/Falconer.exe` (NSIS, one click, per user), `latest.yml`; on Linux it needs Wine |

The `*.yml` files are what the updater reads (`latest*.yml`; a test build may be named by its
channel, `test*.yml`).

## Releases

| How                                          | Publishes                                                                          |
| -------------------------------------------- | ---------------------------------------------------------------------------------- |
| `pnpm release`                               | The `package.json` version as `v<version>`, from the commit on `origin/main`       |
| `pnpm release --test`                        | `v<version>-test.<n>` as a prerelease, from any pushed commit (see `updates.md`)   |
| **Build** workflow, Actions tab, publish = … | `no`: only builds (artifacts); `test` or `release`: the same as above, built on CI |

`scripts/release.mts` checks the commit and the tag, runs `pnpm check`, builds both with the
chosen version (`-c.extraMetadata.version`, so `package.json` doesn't change for a test), checks
that every update file names that version, and runs `gh release create` with generated notes.
`--dry-run` stops before publishing.

## The installed app

- **Data folder: `falconer`**, as when running from source (`~/.config/falconer`,
  `%APPDATA%\falconer`). The packaged app is named "Falconer", which alone would move it to
  `Falconer`; `configureApp` pins it. The logins will live there, so the name never changes.
  `--user-data-dir` still wins, for test copies.
- **Nothing attaches from outside.** It will hold logged-in accounts, so it drops
  `--remote-debugging-port` / `--remote-debugging-pipe`, and Electron's fuses turn off
  `ELECTRON_RUN_AS_NODE`, `NODE_OPTIONS`, `--inspect`, and loading anything but its own checked
  `app.asar`. Running from source keeps the debugging port.
- **Uninstalling keeps the data folder** (`deleteAppDataOnUninstall: false`).
- `build/installer.nsh`: under Wine, electron-builder's "is the app running?" check always says
  yes; the installer skips it there, so it can be tried on Linux.
- `build/icon.svg` is the shield (`falconer-mark.svg`) centred on a square; `icon.png` is it at
  512 px: `rsvg-convert -w 512 -h 512 build/icon.svg -o build/icon.png`.

## Electron's binary in development

Since Electron 45 the `electron` package no longer downloads its binary on install; it waits
until something asks for its path. electron-vite reads that path itself and fails with
"Electron uninstall" instead, so `pnpm dev` and `pnpm start` would break whenever
`node_modules/electron` is new. The `postinstall` script (`install-electron`, Electron's own
installer) downloads it after every `pnpm install`. Packaging doesn't need it: electron-builder
fetches its own copy.
