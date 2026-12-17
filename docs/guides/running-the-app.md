# Checking in the real app

The user runs Hyprland on Wayland and plays in this app. Always run it under Xvfb, unless the
check is about the game's networking (the socket, its messages, the protocol).

## Under Xvfb (the default)

- After `pnpm build`, run it wrapped, with a fresh data folder in your scratchpad:
  `env -u WAYLAND_DISPLAY XDG_SESSION_TYPE=x11 xvfb-run -a -s "-screen 0 1600x1000x24"
  ./node_modules/.bin/electron . --ozone-platform=x11 --remote-debugging-port=9333
  --user-data-dir=<scratch folder>`. Without `xvfb-run`, or without the X11 switches (Electron
  follows `WAYLAND_DISPLAY`), it opens on the user's screen.
- Its log is `<scratch folder>/logs/recent.log`. One instance per data folder: a second start with
  the same folder quits at once. Stop it by the PIDs `pgrep` gives, never with a pattern that also
  matches your own shell's command line.
- `pnpm page list` / `pnpm page eval --port 9333 '<expression>'` read its pages; a signed-out game
  page still runs the page tweaks, so fake markup put into it checks a tweak's CSS.
- Clicks, keys and screenshots work with `xdotool` and `import` on the Xvfb display. Drags don't:
  send them as DOM drag events through the DevTools port (`http://127.0.0.1:9333/json` lists the
  pages: the window, `overlay.html`, the game views).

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
