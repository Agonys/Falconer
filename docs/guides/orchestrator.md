# The orchestrator

One thread a day plans, delegates and tracks; workers do the work. Why: a session's cost grows with
its context on every call. Measured 2026-12-18 over all sessions so far: one 2,100-call session
was 71% of all tokens, at about 185k of context per call; one-task sessions ran at 50–110k.
Short workers and a thin orchestrator keep every context small.

## Roles

- **Orchestrator**: one thread a day, on Sonnet at medium. Reads the board and the docs, writes
  briefs, starts workers (at most two at once), tells the user what is ready. **Never changes
  code** (`src/`, `tests/`, `scripts/`, build or config files), not even a one-line fix: every code
  change goes to a worker, however cheap it looks. It may edit docs and skills itself when that
  costs less than a worker's start.
- **Worker**: one task, one branch. Investigates, changes, tests, commits on its branch, reports.
- **User**: reviews every change, tests in the game, decides what is done, merges.

## Starting the day

The user opens a new thread on Sonnet at medium (set in T3: neither the skill nor the hook picks
the orchestrator's own model) and starts it with `/orchestrator`
(`.claude/skills/orchestrator/`): when they sit down, not on a schedule, since a thread left idle
loses its cache and loads it all again on the first reply. Never yesterday's thread: reloading a
long context costs more than starting fresh. It reads, in this order and nothing more: the titles
of the board's Todo and In Progress issues, `git log --oneline -10`, `git branch`. Before its first
tool search it reads [orchestrator-tools.md](orchestrator-tools.md) and loads only the tools named
there, by exact name.
Then it proposes the day's plan and waits for the user.

## Handing over to a new thread

The orchestrator starts its own successor only once the hook warns that its context passed 150k
(`scripts/contextSizeHook.mts`, set in `.claude/settings.json`, only in a thread started with
`/orchestrator`), and only when no worker is running and nothing is In Progress on the board. The
user asked for this, so it needs no new yes.

The user can ask for a new thread at any time: start it then, whatever is running or In Progress.
A running worker still reports to the thread that started it, so while one runs, say so and don't
settle this thread.

1. Unless the user asked, wait until no worker is running, no correction is waiting to be sent and
   nothing is In Progress.
2. Put what the board and git don't hold in a comment on its ticket.
3. `t3_thread_launch`: message `/orchestrator`, Sonnet at medium, no `workspaceStrategy` (the
   main checkout). A new thread, not a cleared one: one thread stays one session for
   `pnpm session-cost`.
4. Give the user the new thread's link, and settle this one (`t3_thread_organize`).

## The board (Linear)

Team **Falconer**, issues `FAL-<n>`; the server is `linear-server`, set up for this folder only, so
only the orchestrator in the main checkout has it.

- At the start, list the Todo and In Progress issues by title only; open one issue in full only to brief its worker.
- **A board update goes in the same step** as the call it belongs to (delegating, sending a
  correction, replying), not in a step of its own: every step reads the whole context again.
- One comment per ticket, when its worker starts; a correction adds none, unless the thread or
  branch changed. A ticket the user had moved to To Review goes back to In Progress.
- The orchestrator may create issues, change their status and comment (`CreateIssue` /
  `UpdateIssue`, `PostComment`). Deleting, sharing, merging diffs and releases are blocked in
  `.claude/settings.json`.
- An issue's comment holds the worker's thread link and branch, so a later day picks it up.
- A branch carries its issue's id: `fix/FAL-12-tooltip-width`.
- Statuses: **Backlog** (being refined by the user) → **Todo** (picked for next) → **In Progress**
  (being worked on, corrections and the user's testing included) → **To Review** (moved there by
  the user by hand: the orchestrator doesn't list, read or ask about those issues) → **Done** (the
  user said it's ready to merge), or **Canceled**. The orchestrator moves an issue to In Progress
  when it starts the worker and **leaves it there when the worker reports**; to Done, with the
  merge, when the user says it's ready. Questions and undecided module rows are labels
  (`question`, `module-review`), not statuses.

## Models and effort

- **Research** (where X is, a log, a game message): Haiku, low, native subagent. Haiku is for
  research only, never for a fix or a change.
- **Any fix or change**, however small (text, style, docs included), and a normal feature or bug:
  at least Sonnet, medium, `delegate_task`.
- **Hard** (unclear bug, protocol, cross-area refactor, performance): Opus, medium (high only when
  the user asks for it), `delegate_task`, only after the user agrees.
- **Correction**: the same thread and model, a reply in the worker's thread.

The models are Haiku 5.5, Sonnet 5.6 and Opus 5.6 (`claude-haiku-5-5`, `claude-sonnet-5-6`,
`claude-opus-5-6`), at low or medium effort. Opus alone may also run at high, only when the user asks
for it (and, as always, only after they agree to Opus).

Never ultracode, fast mode, xhigh or max effort, or Fable, and never high on Haiku or Sonnet. If
Haiku fails a lookup, the next try is on Sonnet. A hook enforces the list (not what each model is
used for, nor whether the user asked): `scripts/modelChoiceHook.mts`, set in
`.claude/settings.json`, blocks `delegate_task`, `t3_thread_configure`, `t3_thread_launch`,
`create_threads` and `Agent` calls outside it, and any high effort whose own selection doesn't name
Opus. It also blocks a `delegate_task` that leaves out its model or effort, and an `Agent` call that
leaves out its model (a fork excepted): left out, the child inherits this thread's model.

## Delegating

- **Native subagent** (`Agent`) for a lookup that answers once: nothing to continue, no thread.
- **`delegate_task`** for work: its own thread the user can open and talk to, it outlives the
  orchestrator, it takes its own model.
- **Where a worker works**: by default `isolation: "worktree"`, its own checkout, so two workers
  can run at once on separate branches and the user's checkout stays as it is. A task the user
  wants to watch live in their running app (`pnpm dev` hot-reloads, `pnpm start` needs a
  restart) works in the user's checkout instead (`isolation: "shared"`), on its branch there:
  only one such worker at a time, and only after `git status` there is clean or the user agrees.
  The brief says which, and a worker in a worktree reads the user's running app (its DevTools
  port) without clicking or changing anything there. A worker in a worktree detaches it when
  done (AGENTS.md), since git lets only one checkout hold a branch.
- **Branches**: each task its own branch from `main`. Work that builds on another task starts
  from that task's branch (its parent), or shares it. The brief tells a worker in a new worktree
  to rename its `t3/…` branch to the task's (`git branch -m`), not to create a second one.
- **The brief** is self-contained: the issue, what done looks like, which docs and code to read
  (the orchestrator has read them; the worker doesn't search for them), what not to touch. The
  worker loads AGENTS.md itself: don't repeat its rules.

## The worker's report

Done and nothing to add: one or two lines, naming the check run, its result and the commit
("FAL-12 done on `fix/FAL-12-…`, `pnpm check` passed at a976e2d"). More
lines only for problems, open questions, or what it couldn't check (the game, a mode it couldn't
run). No recap of the diff: the user reads the diff and the thread. A worker commits on its
branch; it never pushes or merges.

## Corrections

The user replies in the worker's thread, or the orchestrator sends the feedback there
(`t3_thread_send`): the worker keeps its context and model. A new worker only when the old one
can't go on.

## Keeping the orchestrator small

- **Never read a worker's thread** (`t3_thread_read`): its report is enough. For anything more,
  ask the worker for an answer of a few lines (`t3_thread_send`).
- **A merge conflict is the worker's**: abort the merge and have the worker bring its branch up to
  date with `main`. The orchestrator doesn't edit the files itself.
