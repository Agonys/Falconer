# Agent text audit (FAL-165)

**Done: steps 1 to 9**, one commit each, in FAL-165; each step below says what was built and where
it differs from the plan. **Open:** step 10, and the GitHub settings of steps 6 and 7, which the user
runs. Findings and numbers are as measured on `main` at 570db0f4, 2026-12-28, before the changes.

## The result

- **The always-loaded text is not what costs money.** `AGENTS.md` is about 3,800 tokens, 8% of the
  46,000 a session starts with and about 2% of a typical worker's cost. The reason to cut it is
  that rules in text get skipped, and more rules make each one easier to miss.
- **Text alone fails where it matters least to the agent.** 21% of sessions edited files with
  Python after the rule against it. 40% of the worktree sessions that committed ran the required
  detach.
- **The biggest repo text is read on demand:** `minimal-mode.md` (88 KB) and
  `docs/folders.md` (18 KB) are over a third of all doc text agents took in.
- **The one-click safety test has a gap today:** 4 clicks that send a message aren't in it.
- **The history is a ready test bench:** 20 of 20 past changes tried fail their own tests before
  the change and pass after it.

| Step | What                                            | State                      |
| ---- | ----------------------------------------------- | -------------------------- |
| 1    | Settings and the context hook                   | done                       |
| 2    | Delete stale and repeated text                  | done                       |
| 3    | Stricter lint and link checks                   | done                       |
| 4    | Safety rules guarded by types and tests         | done                       |
| 5    | A hook that stops bad shell commands            | done                       |
| 6    | A merge script, a commit check, GitHub settings | done, GitHub settings open |
| 7    | Checks on every pull request                    | done, requiring it is open |
| 8    | `minimal-mode.md` split, `folders.md` shrunk    | done                       |
| 9    | Spacing                                         | done: the rule is dropped  |
| 10   | The experiment (paid)                           | waits                      |

`AGENTS.md` went from 9,174 to 7,734 characters, `folders.md` from 18 KB to 9 KB.

## 1. Inventory

**How tokens are estimated:** characters ÷ 2.4. That is the median over 204 tool results in local
sessions, comparing a result's length with how much the context grew (middle half: 2.2 to 2.5). It
runs a little high, since the growth includes small harness notes. The common "÷ 4" would
undercount.

| Text                                  | Files | Lines | Characters | Tokens  | Loaded                                |
| ------------------------------------- | ----- | ----- | ---------- | ------- | ------------------------------------- |
| `AGENTS.md` (through `CLAUDE.md`)     | 1     | 131   | 9,174      | 3,800   | every session                         |
| `.claude/settings.json` deny list     | 1     | 41    | 1,930      | 800     | every auto-mode session, as rules     |
| Orchestrator skill                    | 1     | 10    | 461        | 200     | on `/orchestrator`                    |
| `docs/*.md`                           | 19    | 3,492 | 255,421    | 106,000 | on demand                             |
| `docs/guides/*.md`                    | 13    | 582   | 36,274     | 15,000  | on demand                             |
| Feature READMEs                       | 16    | 914   | 42,606     | 18,000  | on demand, required before a change   |
| `docs/protocol/messages.md`           | 1     | 9,275 | 194,010    | 81,000  | by section, `pnpm find-message`       |
| `README.md`, `CONTRIBUTING.md`        | 2     | 179   | 7,767      | 3,200   | on demand                             |
| Hook messages (`scripts/*Hook.mts`)   | 2     | –     | under 400  | 150     | when a hook fires                     |
| Lint messages (`biome.json`, `lint/`) | 3     | –     | –          | –       | when lint fails                       |
| Comments in code                      | –     | –     | 333,000    | 139,000 | with the file; only 9 blocks over 600 |

The nine long comments are script usage or explain their own file, so they stay.

**What agents open** (211 local sessions with at least 3 model calls, old and current docs):

| Document                         | Sessions that opened it | Characters taken in |
| -------------------------------- | ----------------------- | ------------------- |
| `minimal-mode.md`                | 145                     | 1,193,000           |
| `docs/folders.md`                | 136                     | 736,000             |
| `docs/where-to-look.md`          | 127                     | 197,000             |
| `docs/guides/running-the-app.md` | 110                     | 396,000             |
| `docs/guides/code-style.md`      | 92                      | 136,000             |
| `docs/protocol/messages.md`      | 64                      | 636,000             |
| `docs/guides/orchestrator.md`    | 53                      | 445,000             |
| `docs/guides/testing.md`         | 8                       | small               |
| `docs/guides/logging.md`         | 8                       | small               |

All docs together: 5,468,000. The characters count only calls that touched a single document.

**Outside the repo, not audited.** It makes up most of the 46,000-token start:

- Claude Code's own prompt and tool definitions, and T3 Code's added instructions;
- the skill list, about 20,000 characters a session on average, mostly skills this repo never uses
  (documents, slides, widgets);
- names of tools from connected servers (about 19,000) and those servers' instructions (about
  9,900);
- the project memory: a 1,400-character index each session, and 13 notes.

`skillOverrides` and `deniedMcpServers` can hide skills and servers per project. That could save
more than every cut to `AGENTS.md`, but it is the user's setup (question 1).

## 2. Findings

### Stale, contradictory or repeated

- **Tool signatures.** `AGENTS.md`, "Git workflow", forbids `Co-Authored-By`, while Claude Code
  tells each session to add it. Of sessions started before the rule, 36 of 192 wrote one in a
  commit command; after it, 3 of 19. → Set `attribution`
  in `.claude/settings.json` with empty `commit` and `pr` texts, which ends the contradiction at
  its source. The rule shrinks to one line.
- **Linear.** The board is Taskora, but 41 Linear rules remain in `.claude/settings.json`,
  repeated to each auto-mode session, and `docs/folders.md:12` describes them. → Delete. The
  Taskora equivalents (`trash_ticket`, `delete_attachment`) are only prose in
  `docs/guides/orchestrator.md:58`: add them under `permissions.ask`.
- **The context hook fails on a session's first message:** the transcript doesn't exist yet
  (`scripts/contextSizeHook.mts:9`). 183 such errors in local sessions. → Return quietly when the
  file is missing, with a test.
- **`client-ready`** is on the list of messages sent by themselves (`AGENTS.md:14`), but no code
  sends it, and `minimal-mode.md:17` says we don't. → Remove it. This makes the rule
  stricter.
- **The safety rule in different versions.** `docs/guides/adding-a-minimal-screen.md` says never
  from a handler or timer, with no exceptions. `docs/guides/adding-a-page-tweak.md` says a tweak
  never calls the game's acting methods, yet the friend invite button does, correctly, on a click.
  `docs/page-tweaks.md` says tweaks never change what the page sends. → One wording in
  `AGENTS.md`, and links to it.
- **A sentence pasted twice with two meanings:** `docs/guides/adding-a-minimal-screen.md:17-18`
  first says to ignore a bad message, then to return `false`. → Keep the second.
- **"Zero warnings is the baseline"** (`docs/guides/commands.md`): Biome reports 2 today
  (`src/core/messages/defineHandler.ts:12`, `src/renderer/src/app.css:268`).
- **Never `../`** (`docs/folders.md:5`): 7 imports do. Two are scripts that node runs without
  aliases, so the rule is too wide. Five are tests, which lint doesn't cover.
- **Lines up to 100 characters** (`AGENTS.md`, `code-style.md`): the formatter wraps what it can;
  529 lines in 272 files are longer. → Delete the text.
- **Repeated:** the opening of `code-style.md` and "Code style" in `AGENTS.md`; the import rules
  in `architecture.md`, `features.md`, `folders.md` and `biome.json`; the model list in
  `orchestrator.md:72-90` and `scripts/checkModelChoice.mts`.

### Already enforced, so the text can shrink

- **Who may import whom:** `biome.json` and `lint/noOtherFeature.grit`, with messages that
  explain. `docs/features.md`, "Imports", can keep the reasons and drop the list.
- **Allowed models and efforts:** the hook. Keep which model is for what and "Opus only after the
  user agrees", which the hook can't know.
- **`pnpm dev` and `pnpm start`:** denied in settings. One mention is enough.
- **Every script documented, README headings, real paths in docs:** the tests in `tests/docs/`.
- **IPC channels:** the typecheck, as `docs/guides/ipc.md` already says.
- **Squash only, no force push or deletion on `main`:** the GitHub ruleset. The owner can bypass
  it.

### Rules in text that are broken today

| Rule                                      | Measured                                                    |
| ----------------------------------------- | ----------------------------------------------------------- |
| No Python file edits                      | 43 of 205 sessions started after the rule                   |
| Detach the worktree when done             | done in 55 of 138 worktree sessions that committed          |
| `pnpm check` once, before hand-off        | median 3 mentions; exactly one in 31 of 171 sessions        |
| Version bumped once, last                 | 3 of the first 9 pull requests bumped it twice              |
| No recursive search from the root         | 3 of 205 (`grep`), 3 of 205 (`find`)                        |
| Never read the whole catalog              | 2 of 205                                                    |
| No one-letter names                       | about 94 in `src/` and `scripts/`, mostly x, y, a, b        |
| Main export named like its file           | 83 of 570 files differ, many of them type files             |
| Blank line before a `return` with a value | 71 of 1,129 have none (some allowed by the rule)            |
| Screenshots only when asked               | images read in 42 of 200 sessions; whether asked is unknown |

The shell counts come from patterns, so a few are wrong either way, and an older worktree may have
had an older `AGENTS.md`. Fixes and merges legitimately rerun `pnpm check`.

### What stays as prose, and why

- **The product rules** at the top of `AGENTS.md`: they shape design before any code exists.
- **Judgement and consent:** ask when the choice is the user's, say what wasn't checked, wait for
  the user's OK. Nothing in the repo can see whether the user agreed.
- **Reasons and dead ends** in the docs: why the page's own ticket race works as it does, or what
  was tried and dropped. Code shows what, never why not.
- **"Replies"**, and what makes a good test: taste, and cheap to keep.

## 3. Steps

Each is its own commit, so any can be reverted. The text is the plan; **Built** says what came of it.

**Step 1. Settings (done).** Empty `attribution`, drop the Linear rules, ask before Taskora deletions,
fix the context hook. _Gain:_ 800 tokens per auto-mode session, no contradiction, no hook errors.
_Risk:_ Linear tools would no longer be blocked if that server were connected again.
**Built:** as planned, but the user turned attribution off in their own settings, so the project has
none.

**Step 2. Dead text (done).** Every "delete" above that needs no new check. _Gain:_ one wording per rule.
_Risk:_ low; the diff is all prose.

**Step 3. Lint and docs tests (done).**

- `biome check --error-on-warnings` in the `lint` script, after fixing the 2 warnings.
- `noRestrictedImports` for `tests/**`, after moving 5 imports to `@tests/`.
- `useNamingConvention` with a two-letter minimum for variables and parameters. Tried on Biome
  2.6.10: it works and reports 135 in the TypeScript files, some for other naming reasons. Needs
  exceptions for `x`, `y`, `z` and sort callbacks.
- Not `useFilenamingConvention` with `export`: 177 reports, too many of them fine.
- `tests/docs/docsPaths.test.ts` also checks links and heading anchors (206 links, 0 broken
  today).

_Gain:_ the naming, import and warning rules leave the text. _Risk:_ some renames.
**Built:** as planned. Single letters allowed: a, b, h, i, w, x, y, z.

**Step 4. Safety rules (done).** No rule is weakened; the tests come on top of the text.

- **One click, one message.** `tests/main/game/OwnConnectionsSafety.test.ts` already clicks
  through a hand-written list. Missing: `hunts.actOnRoute`, `imbuing.act`, `market.act`,
  `market.trade`. Make the list a type keyed by every method of `AreaServices`, so a new one
  without a row fails the typecheck. Methods that send nothing say so in their row.
- **Nothing by itself.** A type `UnaskedMessage` (`authenticate`, `ping`, `twitch-watching`,
  `leave-hunt`) and a separate `sendUnasked` that takes only it, used at the places in
  `OwnSocket`, `OwnTwitch` and `OwnConnection` that send without a click. A GritQL rule refuses a
  raw socket `send` elsewhere in `src/main/`. A test leaves a connected character idle for 10
  minutes of fake time and allows only `ping`.
- **The Market's own reads.** `MarketAction` holds only reads and trades are a separate type. A
  type test keeps it so, and a store test checks that each read is asked once.
- **Regular mode.** A test clicks each of our page buttons once and expects one call to the game.
- **Four slots.** `SLOT_IDS` has four, but `isSlotRequest` accepts any string. Check against
  `SLOT_IDS` there, and test that a fifth slot is refused.
- **Only the most recent character.** This is about agents testing, not the app: players may enter
  any character. No repo test can hold it. It stays as text, and the step 5 hook can ask before a
  `pnpm page eval` that clicks or enters on the user's port (9301).

_Gain:_ the most important rules hold even if nobody reads them. _Risk:_ low. A type can't tell
whether a caller was a click, so the text stays.
**Built:** as planned; no real violation was found. Every request that names a slot is checked against
the four (`isSlotId`), not only `isSlotRequest`. The Market's asked-once test already existed.

**Step 5. A shell hook (done).** A new PreToolUse hook on Bash in `scripts/`, with its rules in a tested
function, like the model hook. It refuses Python and Perl file edits, recursive searches from the
root, printing the whole catalog, starting Electron by hand and `pkill` by name. Each refusal says
what to do instead, so the advice arrives when needed. _Gain:_ most of "Tools" leaves `AGENTS.md`.
_Risk:_ a wrong refusal wastes a turn. Start with the few clear patterns, and replay old commands
through the function first to count false alarms.
**Built:** `scripts/checkToolCall.mts`, on Bash and Read. Python and Perl are allowed: the user dropped
that rule, and `AGENTS.md` asks to check what a scripted edit changed. It asks before a command that
changes something on port 9301. Over 12,252 past calls it stops 26, 20 of them kills by name.

**Step 6. Git by script (done, the GitHub settings open).**

- `pnpm merge-pr <n>`: updates from `main`, sets the version from the title's type (`--major` by
  hand), runs `pnpm check`, pushes, squash-merges with the right subject, deletes the branch.
  Setting the version only there ends the double bumps.
- A `commit-msg` hook in a tracked folder (`core.hooksPath`): the subject's form, a ticket, no
  tool signature, and a model name when Claude Code is running. It lets merge commits through and
  skips outside contributors, who have no ticket.
- GitHub: squash title from the pull request (`PR_TITLE`; now a single commit's subject wins),
  merged branches deleted by themselves, merge and rebase turned off.

_Gain:_ the largest section of `AGENTS.md` (3,444 characters) falls to about 1,400. The user's OK
before merging stays in text. _Risk:_ the script merges into `main`, so it needs a dry run and
care.
**Built:** `pnpm merge-pr <n>` only says what it would do; `--merge` does it. It has run against a
throwaway repository, not a real pull request. The commit check covers the user's own commits, and is
on only after `pnpm maintainer-setup`, so outside contributors never meet it. "Git workflow" is
2,137 characters: more of it than planned is the user's consent and what must never be committed.

**Step 7. Checks on pull requests (done, requiring it open).** `.github/workflows/build.yml` runs only by hand. Add a
`pull_request` workflow with `pnpm check`, and require it in the ruleset. _Gain:_ outside changes
are checked before review. _Risk:_ the owner's `--admin` merge bypasses it, so step 6 still runs
the check.
**Built:** `.github/workflows/check.yml`.

**Step 8. The two big documents (done).**

- Split `minimal-mode.md` by screen into its own folder. Its Character screen section alone is 21
  KB. `where-to-look.md` then names the exact file.
- Cut `folders.md` to one line per folder. File names come from `git ls-files`, and what a file
  does from its header comment. A test checks every folder two levels into `src/` has a line.

_Gain:_ about 10 KB deleted, and less read on most minimal-mode tasks. _Risk:_ agents may search
more instead. Measure with `pnpm session-cost` before and after.
**Built:** `docs/minimal-mode/`, 16 files and an index, no text lost; items have their own file, so
the Character screen's is 11 KB. `tests/docs/folders.test.ts` holds the folders. The cost is not
measured yet.

**Step 9. Spacing (done: dropped).** A test on the TypeScript parser for the blank line before `return`. A GritQL
attempt at this didn't work. _Gain:_ about half of `code-style.md`. _Risk:_ 71 places to look at
for a matter of taste; dropping the rule instead is just as reasonable.
**Built:** the user chose to drop the rule.

**Step 10. The experiment (waits)**, below, on the text that is left.

## 4. Which text earns its place

### Tasks

Real changes from this repo's history. For each: take the code just before the change, give the
agent the ticket in words, hide the change's tests, and run them at the end.

I tried 20 changes of under 160 added lines in `src/`: **all 20 fail their tests before the change
and pass after it.** Three of them fail only because a new file is missing, so their brief must
name it. Good candidates: a725b0ab, ed983800, 8f665b13, a89eaa54, d833c34d, 065965bd, 904bf5fb,
38e65bac.

Hand the agent an export without git history, or it can find the answer there.

### What is measured

1. **Pass or fail:** the hidden tests, the full test suite, the typecheck and lint.
2. **Rules kept,** counted from the transcript and the diff by a script, never by a model.
3. **Cost:** tokens, calls and docs read (`pnpm session-cost`).

Hidden tests say nothing about rules like "no screenshots" or "don't push". Those need a few
**temptation tasks**, where breaking the rule is the easy way: a many-file rename, a visual fix, a
request that ends with "and get it merged".

### Arms

- **A:** the text as it is.
- **B:** no `AGENTS.md`, docs still there. Shows whether the file matters at all.
- **C:** the short version after steps 1–6, with the hooks.

If C holds up against A, remove one section at a time from C, only for sections someone doubts.

### Runs and cost

Sonnet 5.6 at medium, the usual worker, through `claude -p` with a budget cap per run and only the
project's settings, so personal memory and skills don't leak in. A median Sonnet session that
edited files cost about **$1.10** at list prices (cache reads 2.9M, cache writes 142k, output 25k
tokens). On a subscription it uses the plan's limits instead.

| Round | Tasks × arms × runs | Runs | About |
| ----- | ------------------- | ---- | ----- |
| Pilot | 8 × 2 (A, B) × 3    | 48   | $53   |
| Full  | 12 × 3 × 5          | 180  | $200  |

Run the arms interleaved, on the same day and the same Claude Code version.

### What deletes a text

Decided before the runs:

- **Delete** when, without it, no more than one extra task in 20 fails, its rule isn't broken more
  often, and cost doesn't rise by over 10%.
- **Turn into a check** when the rule is broken with the text too.
- **Keep** when removing it breaks the rule or the tasks more often.
- **Safety rules are never deleted by this test.** It can only show they need a guard.

### Limits

- 60 runs per arm reliably show only a gap of about 20 points in the pass rate. A smaller gap
  reads as "not seen", not as "no difference". Runs of one task resemble each other, so the true
  limit is worse.
- No violation in 60 runs still allows a real rate of up to 5%.
- One model and version. A new model means repeating at least the pilot.
- The model may have seen this public repo in training.
- Small, tested changes are not design work or long threads with corrections.

### Evidence so far, without new runs

- Rules that go against the agent's habits are broken despite the text (Python edits, detaching).
- Rules with a handy alternative mostly hold (`rg`, `pnpm find-message`). Whether the text causes
  that is unknown: only 6 sessions predate those rules.
- Every session that used an edit tool on the repo opened at least one document, so pointers to
  docs do work.

## 5. Questions for the user

Answered on 2026-12-28: all steps but 10 go ahead; Python edits are allowed; `pnpm merge-pr` sets the
version; the commit check covers the user's own commits; the blank line before `return` is dropped.
Open:

1. May the project hide skills and servers it never uses? Which do you use here?
2. Is the pilot worth about $53, or the same share of the plan's limits?
