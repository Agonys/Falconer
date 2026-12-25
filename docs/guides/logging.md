# Logging

Everything that happens goes to `logs/recent.log`, so a problem can be followed from the
log alone. In development it's in the project folder and the terminal shows it too, in colour
(`colorLogLine`; `NO_COLOR` turns it off); a packaged app keeps it in the data folder
(`~/.config/falconer/logs/` on Linux).

On the next start, the previous session's log is:

- kept as `crash-<time>.log` when something crashed in it (`Logger.crash`: an uncaught error in
  main, a page's or helper's process gone), whether or not it closed afterwards; the last 10 stay.
  The `recent.crashed` file beside the log says so, since the crash line itself can be trimmed.
- kept as `ended-<time>.log` when it only stopped without a "session ended" line (a forced kill,
  a power cut, a native crash of main, which runs none of our code); the last 5 stay.
- cleared when it ended cleanly.

Ctrl+C, `kill` and a logout or shutdown (SIGINT, SIGTERM, SIGHUP) end cleanly: the app quits
without "Close the app?", after writing the drops and the recording (`main/quitOnSignals.ts`).
Helper processes killed along with it don't count as crashes.

Each page's process number is logged when it loads, to match a core dump to its page.

Each runtime has one `Logger`, a class of static methods: `Logger.debug / info / warn / error`.
It's always called by that name, imported where it's used; never passed in or renamed (`log`,
`logger`). Tests spy on it: `vi.spyOn(Logger, 'warn')`.

- **Main:** `@main/logging/Logger`. `Logger.crash` for errors that leave the app in an unknown
  state: the log is then kept as a crash log.
- **Window and overlay:** `@renderer/utils/Logger`. It goes through the console, which main reads
  into the log under the page's name. Anything else's console warnings and errors, uncaught errors
  included, are logged too, with their place in the code.
- **Game page (tweaks):** `@page/Logger`, read the same way under the game view's name.

## What to log

- **Start-up and shut-down**, step by step: what was loaded, from where, with which values.
- **Every action that changes state**: layout, focus, swaps, modes, views, rail, settings, files
  saved. Only real changes: focusing the already focused slot logs nothing.
- **Every boundary that can refuse or fail**: IPC refusals (`warn`), handler failures (`error`),
  files that are missing (`info`), unreadable (`warn`) or can't be written (`error`).
- **Every `catch`** logs what failed and the error, then falls back or rethrows. Nothing is
  swallowed silently.

## Levels and wording

`debug` for details only worth reading while working on something (kept when run from source, or
in the packaged app with Settings → Dev mode → Debug log; Alt, pane arranging and switch timings
are `debug`), `info` for what happened, `warn` for something refused or replaced by a default,
`error` for something that failed. A line names what it's about in words a reader understands
later (`focus → slot-3 (Corvin)`), with details as an object after the message. URL parameters
are removed before writing, since they can hold login tokens; never log a password or ticket on
purpose.

## Switch timings

Each slot switch logs, at `debug`, `[window] switch slot-1 → slot-2 took N ms {…}`
(`renderer/utils/SwitchTiming.ts`: when `game-views:place` / `game-views:focus` were sent and
answered, the window's next frame rendered and painted) and, from main (`GameViews`),
`slot-2: game view to the front {movedMs, drawnMs}` and `its game page took the keyboard in N ms`.

## Performance traces

Settings → Dev mode → Performance trace records a 10 s Chromium trace (every page, the GPU
process, input) into `logs/traces/trace-<time>.pftrace` (`main/logging/recordPerformanceTrace.ts`).
Open it in https://ui.perfetto.dev. Each slot switch is a `switch …` mark in the window's track.
