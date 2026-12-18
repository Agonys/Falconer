# Checking in the real app

The user runs Hyprland on Wayland and plays in this app. Always run it under Xvfb, unless the
check is about the game's networking (the socket, its messages, the protocol).

## Under Xvfb (the default)

- `pnpm run:headless`: builds if `out/` is older than `src/`, makes a fresh data folder, and starts
  the app on a virtual display (`xvfb-run`, X11, never on the user's screen) with the DevTools
  port open (`--port`, default 9333; `--data-dir` to reuse a folder). It runs until stopped:
  start it in the background, stop it by the PID you started (Ctrl+C or `kill`); the app and the
  display go with it. It prints the port and the log, `<data folder>/logs/recent.log`.
- One instance per data folder: a second start with the same folder quits at once.
- `pnpm page list --port 9333` / `pnpm page eval --port 9333 '<expression>'` read its pages; a
  signed-out game page still runs the page tweaks, so fake markup put into it checks a tweak's CSS.
- Clicks, keys and screenshots work with `xdotool` and `import` on the Xvfb display: `pgrep -a Xvfb`
  shows its number (`xvfb-run -a` picks a free one), then `DISPLAY=:<n> xdotool …`. Screenshots
  only when the user asks for one ([AGENTS.md](../../AGENTS.md)). Drags don't work with
  `xdotool`: send them as DOM drag events through the DevTools port
  (`http://127.0.0.1:9333/json` lists the pages: the window, `overlay.html`, the game views).
- Without the script, never start Electron by hand without `xvfb-run` and `--ozone-platform=x11`
  and without `WAYLAND_DISPLAY` unset: it follows that variable and opens on the user's desktop.

## In the game (the user's display)

Checks of the game's networking or the page tweaks need the user's signed-in slots:

1. Ask the user to close their running Falconer, if any, and wait for them to confirm.
2. Build and start it yourself, in the background, with their own data folder (no
   `--user-data-dir`): `./node_modules/.bin/electron . --remote-debugging-port=9333`. Its log is
   the project's `logs/recent.log`.
3. Enter the game only with the most recently active character (AGENTS.md, "Rules"), change no
   game settings, claim nothing, and put back anything a test changed.
4. When you're done, close it and say so.

## The user's own running app

Started with `FALCONER_DEBUG_PORT=9301 pnpm start` (or `pnpm dev`; never in the packaged app):
`pnpm page list` and `pnpm page eval '<expression>'` (`--file`, `--match`, `--first`) read their
live game pages without restarting anything. Read only: no clicks, keys or calls that send a game
message, nothing that changes a setting. Say what you read.

Anything else inside the game (party, hunts, how the tile looks) the user checks. Ask them to
restart the app (main-process changes need it) and to look at the log.
