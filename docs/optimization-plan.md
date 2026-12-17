# Optimization plan: cheaper starts, feature folders

Goal: an agent reaches the right files for a task in few reads, and what it reads is true. Two
tracks: **documentation and tooling** (cheap, first) and **feature folders** (rolling, only where
work already happens). Evidence for each item is in
[planning/agent-startup-costs.md](planning/agent-startup-costs.md); the feature contract builds on
[features.md](features.md), which already describes `feature.ts`, `core/`, `ui/` and `page/`
(today only `page/` exists, in `src/features/`).

Rules for the whole plan:

- Docs and config phases (0 to 3) are committed straight to `main` (the user's call: a branch
  would only add a merge). Code moves (the pilot, the rolling migration) get a branch and the
  manual verification of AGENTS.md. Every step leaves `pnpm check` green.
- No big-bang moves. A feature moves only in the branch of a task that touches it.
- The kernel stays layered: `core`, `shared`, `main` plumbing, `renderer/shell`, `page` runtime.
  The kernel never imports a feature. Touching kernel code for a task is fine.

## The structure of one feature (as decided)

Only the folders a feature needs exist. Window positions is the example.

```
src/features/windowPositions/
  README.md        what the player gets, where the code is, exports, depends on, owns, tests, gotchas
  index.ts         the public API, one per process folder (`main/index.ts`, `page/index.ts`, …)
  shared/          types and channel names used by more than one process (WindowSpot)
  main/            Electron side: SavedWindowSpots, isWindowSpotSave, sanitizeWindowSpots
  page/            the game page side: WindowPositionsController, PageWindowSpots, windowSpotAxis
  renderer/        the window's Svelte side (none here)
  core/            per-session game logic, no Electron/DOM/Svelte (none here)
tests/features/windowPositions/<main|page|…>/   tests mirror the folders
```

- Imports: from outside, only a process folder's `index.ts` (`@features/<name>/main`, `/page`,
  `/renderer`); one entry for the whole feature can't work, because the page script, main and the
  window are different runtimes and a single `index.ts` would pull Electron into the page and
  Svelte into main. Inside a feature, inside a feature a process folder imports itself
  and `shared/`, never another process folder. The kernel never imports a feature. The
  composition roots (`src/main/index.ts`, `src/page/main.ts`, the renderer entries) may import a
  feature's `index.ts` to register it; nothing else.
- Kernel plumbing a feature plugs into stays in the kernel (for window positions:
  `preload/game.ts`, `listenToGamePages`, `shared/ipc/gamePageChannels`, `runPageTweaks`). The
  pilot decides how much of it the feature owns and records it in the README.

## Phase 0: baseline (S)

Measuring costs nothing extra if done from the session transcripts. Sessions are kept in
`~/.claude/projects/<project>/<session>.jsonl`; each subagent has its own file under
`<session>/subagents/`. The script lives in the repo, `scripts/sessionCost.mts`
(`pnpm session-cost <session>`), with a test on a tiny made-up transcript, so it survives between
sessions. It stores no transcript text; only numbers go into the docs (the repo is public).

What it counts, for the first prompt of a session (later prompts start warm and read less):

- **Exploration calls before the first change to the repo.** Agents here change files through
  `Bash` as often as through `Edit` or `Write` (`python3` heredocs, `sed -i`, `cat >`), and
  explore with `cat`, `sed -n` and `grep` as often as with `Read`. So a change is an Edit/Write
  to a path inside the repo, or a Bash command that writes (`sed -i`, `>`, `>>`, `open(…,'w')`,
  `git apply`); a Write to the scratchpad or the memory folder does not count. A read is a Read or
  a Bash `cat`, `sed -n`, `head`, `tail`, `grep`, `rg`, `ls`.
- **Docs among them**: paths under `docs/`, `AGENTS.md`, `CLAUDE.md`.
- **Tokens**, from each assistant message's `usage`, counted once per message id: fresh input plus
  cache writes (not cache reads, which repeat the whole context on every call). Subtract the first
  call's figure: it is the fixed floor (system prompt, tools, memory).

Baseline from the six existing sessions, measured with the script. Most mix several tasks or
start with a question, so only the first prompt of two is a clean single task:

- Window-switch timing logging, a feature: 9 calls before the first change, 3 of them reading
  docs, 43k tokens taken in over the floor.
- A window-arrangement bug: 10 calls before the first change, 2 reading docs, 38k tokens.
- The floor (the first call's input and cache writes) is 15 to 18k tokens, not 45k as first
  guessed. An earlier hand count of 40 calls for the bug was wrong: its first real change was a
  `cat >` write at call 11, which the script finds and a count of Edit and Write calls misses.

So a start costs about 10 calls and about 40k tokens today. That is the number to beat.

- After: run the script on the pilot agent's session and on the next real tasks, one task per
  session from now on. Compare by eye; only a large drop counts, and only if the reads that
  disappeared are the ones the plan targets.
- Honest limit: the feature session already started cheaply (9 calls). The gain from this plan
  may be small for simple tasks and larger for ones that cross layers. If the numbers show no
  difference, the feature folders still stand on their own reasons (one place per feature, a
  README that can't drift), but the claim "saves tokens" is dropped.
- Lint is at zero (done). Silence the `svelte-check` timing lines.

Done: `scripts/sessionCost.mts` (the command) and `scripts/measureSession.mts` (the counting, with
tests in `tests/scripts/`). Usage: `pnpm session-cost --list`, then `pnpm session-cost <id>`.
Sessions are local files under `~/.claude/projects/`, also for sessions run from T3 Code, since
it runs Claude Code. Other providers (Codex and so on) keep their own formats and are not read.

## Phase 1: entry and routing, no code (S)

Status: steps 1 to 5 done (routing lives in `docs/where-to-look.md`; AGENTS.md has one pointer and is 4.9 KB, Git workflow and Rules kept in it as the user wants them always loaded) (code-style guide, routing, tools, `.ignore`, planning docs moved). The
Multiview trim is not done. `AGENTS.md` is 6.2 KB, up from 5.2: the routing and tools are the
reason it is read.

- Done: `AGENT.md` renamed to `AGENTS.md` (the name other tools read on their own), links
  updated, and `CLAUDE.md` is one line, `@AGENTS.md`: the rules arrive in the first prompt of
  Claude Code, and other tools read `AGENTS.md` directly.
- AGENTS.md "Read when you need it" becomes routing by task: area, the doc, the code folder. It
  absorbs what `docs/README.md` offers, so the README stops being a required hop.
- AGENTS.md adds: search with `rg` or `git grep`, never `grep -r`; never Read
  `docs/protocol/messages.md`; read long docs by headings, then by range; the cheap loop (single
  test file, `pnpm typecheck`, `pnpm check` once before hand-off); the headless-launch rule; that
  the repo's commit rules override tool-added attribution.
- `.ignore` for `logs/`, `release/`, `out/`.
- AGENTS.md gets a five-line "Tools" section: find with `rg -n … | head` or `git ls-files | rg`;
  read by range after a search, never `docs/protocol/messages.md`; one file with `Edit`; many files
  alike with `sed -i` and `git diff --stat`, no `python3` heredoc edits (a miss is silent); the
  cheap check loop. AGENTS.md stays near 5 KB: the code-style rules move to
  `docs/guides/code-style.md`, leaving the example and a link.
- Move `steps.md`, `module-review.md`, `open-questions.md` to `docs/planning/`; say "only when
  asked what comes next". Drop the date and version from `steps.md`'s status line.
- Trim the Multiview comparisons out of reference docs (keep them in `planning/`).

Done when: links all resolve (the gain is read from the next sessions, phase 0).

## Phase 2: the feature contract (M, docs and config, no moves)

Status: done. `docs/features.md` is rewritten (layout, entries, import rules, README template);
`tests/docs/` has the README-headings test (13 features listed as still waiting for a README) and
the paths test, which already found four dead paths into the Multiview and Light repos, now
removed. No Biome rules, as decided.

Write it into [features.md](features.md), reconciling what is already there.

- Folder: `src/features/<name>/` with only the parts it needs: `main/`, `renderer/`, `page/`,
  `shared/` (types and channel names for its own use), `index.ts`, `README.md`. `core/` (handlers per
  `GameSession`) is its own folder, as decided. `features.md` still says `ui/` and `feature.ts`;
  it becomes `renderer/`, and the manifest (C5) is dropped. The Biome rule that mentions `ui/` is
  renamed with it.
- `README.md` per feature, fixed headings: what the player gets; where the code is, by process;
  public exports; depends on (kernel parts and other features); IPC channels, settings keys and
  game messages it owns; tests; gotchas and decisions. A list, not a table (Biome pads tables).
  The README replaces that feature's file in `docs/page-tweaks/`.
- One file per feature, `README.md`. No nested `CLAUDE.md`. `AGENTS.md` gets one rule instead: read
  `src/features/<name>/README.md` before reading or changing code there. Done ("if it has a
  README.md"); it applies to every agent and subagent. If the pilot's session shows agents
  skipping it, add a one-line nested `CLAUDE.md` (`@README.md`) per feature.
- Imports follow "Import rules, settled for now" below. Biome rules for them come later; the
  existing `features/*/core` rule stays, with `ui/` renamed to `renderer/`.
- Feature-to-feature: no direct import and no generic string-keyed bus. If two features really
  must talk, the kernel declares a typed port or event in `shared/`, one emits it, the other
  subscribes, both READMEs list it. Add it with the first real case, not before.
- Two checks as tests: every feature folder has a README with the headings; every backticked
  path in `folders.md` and in feature READMEs exists.

Done when: the contract is written, the lint rules exist and pass on the current tree, both tests run.

## Phase 3: guides and tooling (M)

Status: done, with changes. `pnpm find-message <type>` (not `message-catalog --find`),
`pnpm run:headless` (tested: starts, lists pages, stops without leftovers), `commands.md` with a
test that every script is in it, and four guides: `adding-a-page-tweak`, `adding-a-minimal-screen`,
`adding-a-main-feature`, `adding-a-setting` (`ipc.md` unchanged). `folders.md` is only partly
trimmed (scripts bullet, a "Where a new file goes" section); the file-by-file lists stay for now.

- One guide per surface, in `docs/guides/`, because the surfaces differ too much for one
  abstraction (the user's call): `adding-a-page-tweak.md` (game page, regular mode),
  `adding-a-minimal-screen.md` (handlers in main, snapshot, Svelte view, one click = one message),
  `adding-a-main-feature.md` (no UI, e.g. notifications), `adding-a-setting.md` (type, sanitiser,
  Settings page, file), and `ipc.md` extended. Each: when to use it and what it must never do;
  the files to create in order and their folders; the shape to export (a plain type, checked by
  `pnpm typecheck`) and the one line to add in the composition root; the tests; a real feature to
  copy; how to check it (headless, or the game). AGENTS.md routes to them by task. A feature's
  README says which surfaces it uses. The path test covers every path a guide names.
- `pnpm run:headless`: builds if stale, scratch data folder, Xvfb with the right switches, prints
  the debug port and log path, cleans up. The running-the-app guide shrinks to it.
- `pnpm message-catalog --find <type>`: one message's schema and masked example.
- `docs/guides/commands.md`: one entry per `package.json` script (what it does, when to use it,
  arguments, cost, cautions such as `release` and `dist`). AGENTS.md keeps its short list and links
  to it. A test fails when a script in `package.json` is missing from the guide.
- Shrink `folders.md` to layers, aliases, naming rules and where a new file of each kind goes.

Done when: the recipes exist and the headless guide points at the script.

## Page-tweak docs moved

Done: the 13 documents in `docs/page-tweaks/` are now the `README.md` of their feature folders,
with the four required headings (the old text is under "What the player gets"; the other
sections were generated from the code and should be read once by a person). `docs/page-tweaks/` is
gone, code comments point at the READMEs, and the README test no longer has a waiting list.

## Phase 4: pilot (M per feature)

Choose by what is scattered most and is cheap to test. Candidates, with files today:

- **Updates**: `main/updates` (10), `shared/updates` (2), the update window and badge in the
  renderer. Biggest spread; tested.
- **Window positions**: `main/windowSpots` (3), `shared/windowSpots` (1), the page tweak
  (4 files). Small; good for proving the contract.

Window positions goes first (decided). A fresh agent does it, given only a short brief: the goal,
the branch, the done criteria. It rebuilds the feature in the new layout with no behaviour
change, writes its README, folds `docs/page-tweaks/window-positions.md` into it. Its transcript
is then read with the phase 0 script.

**Result (2026-12-17, merged as 0.10.6).** A fresh agent did it from the docs: 5 calls and 24k
tokens over the floor before its first change (earlier: 9 and 43k for a feature, 10 and 38k for a
bug), 23 calls in all, about 2.5 minutes. The brief named the files, so part of that is the
brief. The user checked it in the game: the windows come back as before. What it found, all
fixed: `tsconfig.node.json` lacked the `@features/*` alias; Biome forbade `src/shared/` from
importing a feature (now it allows `@features/<name>/shared` only); `features.md` didn't say how
a part imports its own `shared/`, that tests may import internals, or that helpers are exported;
the path test failed in any fresh checkout because it named the gitignored `docs/protocol/`.
Not enforced yet: a `page` entry imported from main. The contract held; updates is next, when a
task touches it.

Done when: the pilot is merged, `pnpm check` is green, the user has run the app and confirmed
(AGENTS.md's manual verification), and the pilot's session reads clearly less before its first edit, or doesn't. If it doesn't,
stop and revise the contract before moving anything else.

## Phase 5: rolling migration

- Rule for AGENTS.md: a task that changes a scattered feature moves it first, as its own commit in
  the same branch (move, then change), so review and blame stay readable.
- Order follows the work, not a list. Likely candidates as they come up: hunt return
  notifications, library, Twitch, loot colours and the loot list, settings pages.
- Features that are really kernel (`GameViews`, `GameSession`, the frame codec, the stores, the
  shell) are not moved. Doubtful cases: ask.
- Tests keep mirroring `src/` until the pilot says otherwise; colocating them is a separate choice.
- No `defineFeature`: each process's list of features is written by hand against the folders
  that exist.

## Decisions

Agreed in discussion:

- Feature folders with a README each, describing what the feature does, how, and what it holds.
- A feature exports parts through `index.ts`; others use only that.
- Migration is rolling: a feature moves only when a task touches it. No big-bang refactor.
- Kernel (`core`, `shared`, `main` plumbing, `renderer/shell`, `page` runtime) stays layered.
  Touching it for a task is fine.

Settled by the user:

- Measure from transcripts (phase 0), one task per session from now on; no extra benchmark runs.
- Docs and config phases go straight to `main`, no branch. The lint warning gets a `biome-ignore`.

- No feature-to-feature service now. When a real case appears, a typed port declared in `shared/`
  (no generic bus), added then and listed in both READMEs.

- Folder names: `main/`, `renderer/`, `page/`, `shared/` per feature, and `core/` kept as its own
  folder (no Electron, DOM or Svelte). Written into the contract in phase 2.
- Pilot: window positions, rebuilt in the new folder layout. Its behaviour stays as it is.
  Updates is second, after the pilot is judged.
- The pilot is done by a fresh agent with no context from this discussion, from the docs alone.
- Planning docs move to `docs/planning/`.

Open, needs a talk:

- Page-tweak docs (`docs/page-tweaks/*.md`, 13 files of about 1 KB): they become the README of
  their feature folder, which already exists for each (`src/features/<name>/`). Either all at
  once after phase 2, as a docs-only move with no code change (recommended: mechanical, and the
  folder an agent lands in has its doc), or one by one when its feature is touched. Either way
  `docs/page-tweaks.md` stays: it describes the shared runtime, and lists the READMEs.

## Still missing before agents can work on the feature folders

Done so far (uncommitted, in the working tree): `AGENTS.md` rename and `CLAUDE.md` import, the
feature-folder rule, lint at zero warnings, this plan, the evidence doc moved to `planning/`.

- Phase 0: `scripts/sessionCost.mts` with its test, the baseline numbers.
- Phase 1: routing, search and tools rules in AGENTS.md, `.ignore`, the other planning docs moved,
  `code-style.md`.
- Phase 2: the written contract (no Biome rules for now) and the two tests.
- Phase 3: recipes, `pnpm run:headless`, `message-catalog --find`, `commands.md`, trimmed `folders.md`.
- The pilot brief for the fresh agent (goal, branch, done criteria; written after phase 2).

## Import rules, settled for now

1. **Each feature has the process folders it needs**, each with its own `index.ts`
   (`@features/<name>/main`, `/page`, `/renderer`, `/shared`, `/core`).
2. **An importer may take only the entry of its own process.** Main code imports `main` (and
   `shared`, `core`), page code imports `page`, the window imports `renderer`. Never a page entry
   from main or IPC code, never a renderer entry from main, never anything past an `index.ts`.
   This covers the kernel too: kernel files may import the matching entry of a feature, so the
   nine kernel files that touch window positions keep working with thin imports. No injection from
   the composition roots for now; if one feature's name must not appear in a kernel file, that
   case gets an injection then.
3. **Inside a feature** a process folder imports itself and `shared/`, never another process folder.
4. **Biome does not enforce this yet.** It is written in the contract and checked in review. Rules
   are tried later, once the layout has proved itself; until then lint passing says nothing about it.
5. **Versions:** a docs-only commit on `main` bumps the patch; a no-behaviour refactor, patch too.

## Still open

- Page-tweak docs: settled. All 13 move into their feature folders as `README.md`, at once, as
  a docs-only step after phase 2. Pages stay in `src/features/<name>/page/` (no separate
  "game injects" folder: most tweaks also have settings, so they are not page-only).
  `docs/page-tweaks.md` stays for the shared runtime and lists the READMEs.
- C5 manifests (`defineFeature`): dropped (the user's call). No wrapper that defines a feature.
  Instead a fixed structure: each process folder's `index.ts` exports named things in a shape
  given by a plain TypeScript type (`satisfies PageTweak`, and so on), and each process's
  composition root lists the features it uses with ordinary imports (`src/page/main.ts` already is
  such a list). A feature that needs more exports more. `features.md` and the C5 row of
  `steps.md` are rewritten in phase 2 to say this.
- Nothing is committed: one commit for the work so far, then one per phase.

## Still missing before agents can work on the feature folders

Done so far (uncommitted, in the working tree): `AGENTS.md` rename and `CLAUDE.md` import, the
feature-folder rule, lint at zero warnings, this plan, the evidence doc moved to `planning/`.

- Phase 0: `scripts/sessionCost.mts` with its test, the baseline numbers.
- Phase 1: routing, search and tools rules in AGENTS.md, `.ignore`, the other planning docs moved,
  `code-style.md`.
- Phase 2: the written contract (no Biome rules for now) and the two tests.
- Phase 3: recipes, `pnpm run:headless`, `message-catalog --find`, `commands.md`, trimmed `folders.md`.
- The pilot brief for the fresh agent (goal, branch, done criteria; written after phase 2).

## Import rules, settled for now

1. **Each feature has the process folders it needs**, each with its own `index.ts`
   (`@features/<name>/main`, `/page`, `/renderer`, `/shared`, `/core`).
2. **An importer may take only the entry of its own process.** Main code imports `main` (and
   `shared`, `core`), page code imports `page`, the window imports `renderer`. Never a page entry
   from main or IPC code, never a renderer entry from main, never anything past an `index.ts`.
   This covers the kernel too: kernel files may import the matching entry of a feature, so the
   nine kernel files that touch window positions keep working with thin imports. No injection from
   the composition roots for now; if one feature's name must not appear in a kernel file, that
   case gets an injection then.
3. **Inside a feature** a process folder imports itself and `shared/`, never another process folder.
4. **Biome does not enforce this yet.** It is written in the contract and checked in review. Rules
   are tried later, once the layout has proved itself; until then lint passing says nothing about it.
5. **Versions:** a docs-only commit on `main` bumps the patch; a no-behaviour refactor, patch too.

## Still open

- Page-tweak docs: all 13 moved into their feature folders at once (after phase 2), or one at a
  time. Explained to the user, waiting for the answer.
- Nothing is committed: one commit for the work so far, then one per phase.

## Baseline: when an agent may start on a feature

All of these hold on `main`:

- `pnpm check` passes with zero warnings.
- `CLAUDE.md` delivers AGENTS.md in the first prompt; AGENTS.md routes a task to its doc and folder.
- The contract is in `features.md` (layout, README template, the import rules above).
- The two tests (READMEs, paths) pass.
- A recipe exists for the task type, or the task is the first of its kind.
- The baseline numbers (calls and tokens before the first change) are recorded.
- The user's checks stay: a branch from up-to-date `main`, REQUIRED MANUAL VERIFICATION before
  any merge, and no checks in the game with any character but the most recent one.

## Task list, in order

0. Commit what exists. Answer "Still open".
1. Phase 0: transcript script, baseline numbers. (S)
2. Phase 1. (S)
3. Phase 2: the contract, the README template and two tests; Biome rules later. (M)
4. Phase 3, split into branches by item, in any order. (M)
5. Pilot brief, then the fresh agent does window positions on
   `refactor/window-positions-feature`; the user verifies in the game. (M)
6. Read the pilot's session with the script; revise the contract or continue with updates. (S)
7. Rolling migration from there.
