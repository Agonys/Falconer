# Packaging

electron-builder turns the built `out/` into an installable app. The config is
`electron-builder.config.mjs`; icons and installer scripts are in `build/`.

| Command           | Builds                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `pnpm dist:linux` | `release/Falconer.AppImage`, `latest-linux.yml`                                          |
| `pnpm dist`       | `release/Falconer.exe` (NSIS, one click, per user), `latest.yml`; on Linux it needs Wine |

The `*.yml` files are what the updater reads (`latest*.yml`; a test build may be named by its
channel, `test*.yml`).

## Releases

| How                                | Publishes                                                                        |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `pnpm release`                     | The `package.json` version as `v<version>`, from the commit on `origin/main`     |
| `pnpm release --test`              | `v<version>-test.<n>` as a prerelease, from any pushed commit (see `updates.md`) |
| **Build** workflow, after approval | The same two, built on CI                                                        |

`scripts/release.mts` checks the commit and the tag, runs `pnpm check`, builds both with the
chosen version (`-c.extraMetadata.version`, so `package.json` doesn't change for a test), checks
that every update file names that version, and runs `gh release create` with the changelog's lines as notes ([updates.md](updates.md),
"Changelog").
`--dry-run` stops before publishing.

## The Build workflow

`.github/workflows/build.yml` runs on every push to `main` or `release/**`:
`pnpm check` → (`build linux`, `build windows`) → (`publish test`, `publish release`).

To publish, open the run, **Review deployments**, tick `test`, `release` or both, approve. Nothing
publishes otherwise; a job nobody approves fails after 30 days.

- The version is built into the files, so each build job builds twice, into artifacts of their
  own: `linux-test`, `linux-release`, `windows-test`, `windows-release`.
- A test build from CI is `<version>-test.<run number>`: known when it is built, before any
  approval. `pnpm release --test` takes the highest published number plus one.
- **A test can be approved late**, also after `main` moved on or `<version>` was released (test
  copies only look at test releases). Approve them oldest first: a test published after a newer
  one has a lower version.
- **A release only from what `main` is now.** Once something else is pushed, approving the older
  run's `publish release` fails ("this commit is not what is on origin/main"): approve the newest
  run's. This keeps an older version from becoming the latest release.
- A waiting run neither blocks nor is cancelled by later pushes: each push has its own run.
- On `release/**` only `publish test` is offered, as `<the branch's version>-test.<run number>`
  (`package.json` there still says `main`'s).
- **Run workflow** (Actions tab) builds again; from a branch other than `main` or `release/**` it
  only builds.

### One-time setup

Before the workflow is first on `main`: GitHub creates a missing environment with no reviewer.

- Environments `test` and `release` (Settings → Environments), each with the owner as **required
  reviewer**, **Prevent self-review** off (the owner also pushes), and deployment branches limited
  to `main`; `test` also allows `release/*`.
- Rebase merging allowed (Settings → General, and in the `main` ruleset's merge methods), for
  release branches' pull requests.
- A ruleset on `release/**/*`: `pnpm check` required (not on creating the branch), no force push,
  the owner may bypass.
- In each environment, a secret `RELEASE_TOKEN`: the owner's fine-grained token for this repository only, with
  **Contents: read and write**. The tag ruleset "release tags: owner only" refuses the workflow's
  own token. It expires: replace it in both environments.

The secret stays out of reach of outside pull requests: it is the environment's, so only an
approved job from `main` (or, for `test`, a release branch) gets it, and `check.yml` (the only workflow they start) uses none.

## Release branches

For several fixes and features that go out together. Without one, a branch goes straight into
`main` as before.

1. Start `release/<version>` from `main`, named after the version it should become, and push it.
2. Each change branches from the release branch and goes back by a pull request into it.
   `pnpm merge-pr <n>` squashes it there; the version stays.
3. When it is ready, open one pull request from the release branch into `main`, and run
   `pnpm merge-pr <n>` from a checkout of the release branch. It sets the version once, one step
   from `main`'s (minor if the branch holds a `feat`, else patch; `--major`), and **rebase-merges**,
   so every change stays a commit of its own on `main`. The version is a `build:` commit of its
   own, which also writes the changelog's lines, one per change, and gets none itself. It refuses
   while pull requests into the release branch are open.

**Never "Squash and merge" or "Rebase and merge" on GitHub's page for these**: the first joins all
changes into one commit, both leave the version.

**Urgent fixes** still go straight to `main`. The release branch catches up by a merge, pushed as
it is (the owner bypasses the required check; the Build run checks it):

```sh
git switch release/<version> && git pull
git fetch origin && git merge origin/main && pnpm check && git push
```

The rebase merge leaves that merge commit out and replays the changes on `main`. If the merge
needed a conflict solved, the replay can't repeat it: `pnpm merge-pr` then stops before pushing
anything. The way out rewrites the release branch, so it needs the user's yes each time, with no
pull request into it open: `git rebase origin/main` (solve the conflicts),
`git push --force-with-lease`.

## Installing on Linux

[`install.sh`](../install.sh), from Multiview's, installs it for the current user (no sudo):

```sh
curl -fsSL https://raw.githubusercontent.com/Agonys/Falconer/main/install.sh | sh
curl -fsSL https://raw.githubusercontent.com/Agonys/Falconer/main/install.sh | sh -s -- --uninstall
FALCONER_APPIMAGE=release/Falconer.AppImage sh install.sh   # a local build instead
```

The AppImage goes to `~/.local/share/falconer/` (it updates itself there), the `falconer`
command to `~/.local/bin/`, the icon from `build/icon.png`, and `falconer.desktop` to the app
menu: its name matches `desktopName`, and `StartupWMClass=falconer` groups the window under it.
The command is a small script, not a link: appimaged (an AppImage daemon) watches
`~/.local/bin` and made a second menu entry, "Falconer (0.10.0)", for the link an earlier
version put there, run through firejail with `--no-sandbox`. Installing removes such entries
(`appimagekit_*.desktop` that start our command or AppImage) and their icons. Uninstalling keeps the data folder. Without `FALCONER_APPIMAGE` it downloads
`releases/latest`, which skips prereleases: it needs a published release.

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
