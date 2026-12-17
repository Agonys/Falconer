# Agent start-up costs

Where an agent loses tokens and time before it writes its first line, and what to change. Written
2026-12-17 from a read of the repo, not from the usual way things were done. Each item has the
evidence, the fix and a rough size (S: minutes, M: an hour, L: a day). Ordered by payoff.

What already works, so it isn't undone: AGENTS.md is short (5 KB, about 1.3k tokens); one file
per class, named after the class, so `git ls-files | grep Name` finds things faster than any doc;
Biome enforces the layers; `docs/folders.md` matches the tree today (checked); tests mirror `src/`;
`pnpm typecheck` takes 7 s, `pnpm test` 2.4 s (524 tests), `pnpm lint` 0.2 s.

## 1. The first read costs a round trip (S)

`CLAUDE.md` held one line, "Read AGENT.md". The agent loads CLAUDE.md, then spends a turn
reading AGENTS.md, then another on `docs/README.md`, then another on the area document. Three
sequential reads before any code.

- Make `CLAUDE.md` import it (`@AGENTS.md`) so the rules arrive with the first prompt. Keep
  AGENTS.md as the name other tools read.
- Fold the routing of `docs/README.md` into AGENTS.md (item 2), so the README stops being a
  required hop.

## 2. No task-to-document routing (S)

AGENTS.md's "Read when you need it" lists the five guides but not the area documents (layout,
sessions, minimal mode, page tweaks, insight, library, updates). Those are reachable only
through `docs/README.md`, which describes each in a sentence. An agent therefore reads the
README and guesses, or reads `docs/layout.md` (17 KB, about 4.5k tokens) when it needed one of
its twelve sections.

- Replace the list with routing by task: "changing a page tweak → `docs/page-tweaks/<name>.md`
  and `src/features/<name>/page/`", "Settings window → …", "a new game message → guides/game-messages.md,
  `src/core/messages/handlers/`". One line per area, with the code folder next to the doc.
- Put `grep -n '^#' <doc>` first in the advice for any document over 8 KB (`layout.md`,
  `sessions-and-modes.md`, `module-review.md`), then read by line range.

## 3. Planning documents sit next to reference documents (S)

`steps.md` (6 KB), `module-review.md` (12 KB), `open-questions.md` and "Alternatives considered"
in `layout.md` are history and plans. 18 of the docs mention Multiview or `~/Workspace/huntera`,
repositories an agent can't see. A feature agent has no reason to read any of it, but nothing says
so, and `steps.md` is the first thing the README's "Planning" list offers.

- Move them to `docs/planning/` and say in AGENTS.md: read only when asked what comes next.
- `steps.md` holds "Updated 2026-12-17, version 0.10.0", which is stale at the next merge and is
  a second place for the version. Drop the date and version; git log says it.
- In reference docs, cut or footnote the Multiview comparisons: "as in Multiview" explains nothing
  to a reader without Multiview.

## 4. Big or private directories get swept by broad searches (S)

On disk: `logs/` 2.0 GB (crash logs, session logs), `release/` 805 MB, `out/`, and
`docs/protocol/` 628 KB (`messages.md` alone is 194 KB, about 50k tokens; gitignored and local).
`rg` and `git grep` skip the first three through `.gitignore`; `grep -r`, `find` and many
subagents don't. One careless Read of `messages.md` costs more than the whole of AGENTS.md plus
the docs.

- Add to AGENTS.md: search with `rg` or `git grep`, never `grep -r .`; never Read
  `docs/protocol/messages.md` whole.
- Give the catalog a lookup instead: `pnpm message-catalog --find <type>` printing one message's
  schema and a masked example. The catalog is the only route to a message's shape, and it's
  a 194 KB file. (M)
- A `.ignore` file listing `logs/`, `release/`, `out/` helps tools that honour it.

## 5. Cross-cutting changes are rediscovered every time (M)

Adding one setting touches `shared/settings` (`AppSettings`), `main/settings` (`Settings`,
`sanitizeAppSettings`, `isAppSettings`), the renderer's `settings.svelte.ts` store and a page under
`overlay/settings/`, plus the test for the sanitiser. Adding an IPC channel, a message handler or a
page tweak is the same kind of walk. The agent finds each file by reading neighbours, usually the
most recent similar commit.

- Write recipes, five lines each, in the guides: add a setting, add an IPC channel (exists:
  `guides/ipc.md`, check it lists the tests), add a message handler, add a page tweak, add a
  Settings page. Each is the file list in order plus "copy this one as the model" naming a
  recent example. That replaces a grep-and-read of 10 to 20 files.
- Optional: turn the two most common into scaffolds (`pnpm new handler <name>`). Skip unless the
  recipes still prove slow.

## 6. Running the app is a paragraph the agent must assemble (M)

`running-the-app.md` has the Xvfb incantation (env unsets, `xvfb-run` flags, `--ozone-platform=x11`,
`--remote-debugging-port`, a scratch `--user-data-dir`), process cleanup rules, and the in-game
procedure. The user's memory file also carries the headless warning, which means agents have
launched the app on the user's real desktop before. That's a costly mistake and a retried
long command.

- A script, `pnpm run:headless [--keep]`: builds if `out/` is older than `src/`, makes a scratch data
  folder, starts under Xvfb with the right switches, prints the debug port and the log path, and
  stops cleanly on exit. The agent calls one command. (M)
- Move the one-line rule ("never launch without `xvfb-run` and the X11 switches") up into AGENTS.md
  "Rules", since that failure hurts the user.

## 7. The feedback loop has noise and a full-gate default (S)

- `pnpm check` runs typecheck, lint, test and build in series, about 30 s or more with the
  build. Agents run it after every edit. State the cheap loop in AGENTS.md: a single test file with
  `pnpm vitest run tests/<path>`, `pnpm typecheck` after types change, `pnpm check` once before
  hand-off only.
- The baseline isn't clean: `pnpm lint` ends with "Found 1 warning" before any change. An agent
  can't tell whether its edit caused it, and spends calls finding out. Fix it so the baseline
  is zero.
- `pnpm typecheck` prints `START` and `COMPLETED` timing lines from `svelte-check`. Use
  `--output machine-verbose` or pipe through `tail`; small, but it repeats on every run.

## 8. Instructions that conflict with the harness (S)

AGENTS.md says "No `Co-Authored-By` line, ever". Claude Code's session reminders add an
attribution line to commits. The agent has to resolve that conflict itself each time, sometimes
by asking. Say in AGENTS.md that this repo's rule overrides tool defaults for commits and PR text.
Same for "wait for REQUIRED MANUAL VERIFICATION before merging": clear, keep it.

## 9. Documents that can drift have no check (M)

Today they match the tree, but `folders.md` (5.8 KB) and the `steps.md` status line are written
by hand, and the rule that keeps them true is a sentence in AGENTS.md. A stale `folders.md` is
worse than none: the agent trusts it and skips the grep.

- A test (`tests/scripts/docsPaths.test.ts`) that takes every backticked file or folder path in
  `folders.md` and the `docs/` code pointers, and fails when one doesn't exist. About 30 lines.
- Shrink `folders.md` to what a listing can't say: layers and import aliases, the naming rules,
  where a new file of each kind goes. The file-by-file part duplicates `git ls-files` and is
  where drift happens.

## 10. Smaller things

- The `docs/page-tweaks/` files (14 files of about 1 KB) are good size, but code doesn't point back.
  A one-line `// docs/page-tweaks/<name>.md` at the top of each controller lets an agent
  that started from code find the decision behind it.
- Large source files agents will read whole: `GameViews.ts` (495 lines), `workspace.svelte.ts`
  (494), `OwnConnections.ts` (470), `GameLibrary.ts` (466). Say in AGENTS.md to read by range
  after a `grep -n`; splitting only if one keeps growing.
- Memory notes ([headless run], [Biome formats Markdown]) cover things the repo should say itself.
  Anything a memory repeats for every agent belongs in AGENTS.md or a guide, where a fresh
  checkout also gets it.
- Vitest starts 88 workers at about 167 ms each; `isolate: false` would save about 0.8 s of 2.4 s.
  Not worth the shared-state risk. Listed so nobody re-investigates.

## Suggested order

1. Items 1, 2, 4 (the AGENTS.md edit and `.ignore`): one small change, saves a round trip and removes the
   worst single read.
2. Item 3 (move planning docs) and item 7's clean lint baseline.
3. Item 5 recipes, then item 6 script: they cut the most repeated exploration.
4. Item 9 test, when `folders.md` is trimmed.
