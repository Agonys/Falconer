# Checking in the real app

The user runs Hyprland on Wayland and plays in this app. Two ways to check, and they don't mix:

- **Your own copy, always headless under Xvfb.** Every change you make is tried in a copy you
  start yourself (below). Never start the app on the user's display.
- **The user's running app, to read.** When it has its DevTools port open, read it freely for what
  only the real game shows (live messages, the page's real state), instead of faking it. Read
  only; anything that would change it needs the user's yes first (the last section).

## Your own copy under Xvfb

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

## The user's running app (read only)

Started by the user with `FALCONER_DEBUG_PORT=9301 pnpm start` (or `pnpm dev`; never in the
packaged app). Check that it is open: `pnpm page list --port 9301` lists its pages. Never
give your own copy that port: the copy would get none, and a script on 9301 would drive the user's
app.

- **Allowed without asking:** `pnpm page list` and `pnpm page eval '<expression>'` with `--port 9301` (`--file`,
  `--match`, `--first`) that only read: the game pages, the window's state, the log. This is how
  to check what needs the real, signed-in game: the real messages, the real DOM, what a tweak
  does to it. Say what you read.
- **Ask first, then wait for the answer:** anything that changes the running app: a click, a key,
  a setting, a call that sends a game message, a reload, a restart. Say what it would change and
  why a copy of your own can't show it.
- **Entering the game** (any character): only the most recently active one, and only when the
  user asks ([AGENTS.md](../../AGENTS.md), "Rules").
- Main-process changes need a restart of the user's app: ask them to restart it and to look at
  the log.
