# The orchestrator

One long-running thread plans, delegates and tracks; workers do the work. Why: a session's cost grows
with its context on every call. Measured 2026-12-18 over all sessions so far: one 2,100-call session
was 71% of all tokens, at about 185k of context per call; one-task sessions ran at 50–110k.
Short workers and a thin orchestrator keep every context small.

## Roles

- **Orchestrator**: one thread, on Sonnet at medium. Reads the board and the docs, writes
  briefs, starts workers (at most four at once), tells the user what is ready. **Never changes
  code** (`src/`, `tests/`, `scripts/`, build or config files), not even a one-line fix: every code
  change goes to a worker, however cheap it looks, docs and skills included.
- **Worker**: one ticket, one branch. Investigates, changes, tests, commits on its branch, reports.
- **User**: reviews every change, tests in the game, decides what is done and what is merged.

## Starting

The user opens a thread on Sonnet at medium (set in T3: neither the skill nor the hook picks the
orchestrator's own model) and types `/orchestrator` (`.claude/skills/orchestrator/`). Load nothing
up front: an orchestrator is only replaced when nothing is pending. Read tickets, git or docs when a
request calls for them, and load tools by the exact names in
[orchestrator-tools.md](orchestrator-tools.md).

## Handing over to a new thread

There is one orchestrator, not one a day. It starts its own
successor only once the hook warns that its context passed 150k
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

## The board (Taskora)

Project `FAL`, through the `taskora-fal` MCP server. If its tools are missing, ask the user to connect
it; don't fall back to a file.

- List only the tickets a request is about; open one in full only to brief its worker.
- **A board update goes in the same step** as the call it belongs to (delegating, sending a
  correction, replying), not in a step of its own: every step reads the whole context again.
- When a ticket's worker starts, set its branch and thread link, so a later thread picks it up; a
  correction changes nothing unless they did. A ticket the user had moved to To Review goes back to
  In Progress.
- **Every change has a ticket**, docs and tiny ones included: when none matches, the orchestrator
  creates one before starting the worker, and the brief gives its number.
- The orchestrator may create tickets, change their status and comment. Trashing tickets, deleting
  attachments, merging and releases only on the user's word.
- A branch carries its ticket's key: `fix/FAL-12-tooltip-width`.
- Statuses: **Backlog** (being refined by the user) → **Todo** (picked for next) → **In Progress**
  (being worked on, corrections and the user's testing included) → **To Review** (moved there by
  the user by hand: the orchestrator doesn't list, read or ask about those tickets unless the
  user asks) → **Ready to Deploy** (in a release branch, not yet in `main`) → **Done** (in
  `main`), or **Canceled**. The orchestrator moves a ticket to In Progress when it starts the
  worker and **leaves it there when the worker reports**. Once the user confirms it works, it is
  merged and moved on: to Done, or to Ready to Deploy if it went into a release branch. Questions
  and undecided module rows are labels (`question`, `module-review`), not statuses.

## Releases

A release starts only when the user asks: push `release/<version>` from up-to-date `main`. The
branch and merge steps are in [packaging.md](../packaging.md), "Release branches".

- A ticket planned into it gets `release` set to the version. Its brief tells the worker to branch
  from `origin/release/<version>` and to open its pull request into that branch.
- Urgent fixes and tickets outside a release have no `release` and go to `main`.
- What waits is git's to say, not the board's:
  `git fetch && git log --oneline origin/main..origin/release/<version>`.
- Taking the release into `main` needs the user's word and is a new worker's job. Once it is
  merged, set that release's Ready to Deploy tickets to Done.

## Models and effort

- **Research** (where X is, a log, a game message): Haiku, low, native subagent. Haiku is for
  research only, never for a fix or a change.
- **Any fix or change**, however small (text, style, docs included), and a normal feature or bug:
  at least Sonnet, medium, `delegate_task`.
- **Hard** (unclear bug, protocol, cross-area refactor, performance): Opus, medium (high only when
  the user asks for it), `delegate_task`, only after the user agrees.
- **Correction**: the same thread and model, a reply in the worker's thread.

The models are Haiku 5.5, Sonnet 5.6 and Opus 5.6, at low or medium effort; Opus also at high, only
when the user asks for it. Never ultracode, fast mode or Fable. If Haiku fails a lookup, the next
try is on Sonnet. A hook (`scripts/checkModelChoice.mts`, set in `.claude/settings.json`) blocks calls
outside this list, a `delegate_task` without a model or effort and an `Agent` call without a model,
and says why. It can't know what
each model is used for, nor whether the user asked or agreed: that is up to you.

## Delegating

- **Native subagent** (`Agent`) for a lookup that answers once: nothing to continue, no thread.
- **One worker, one ticket**: its follow-ups, corrections, pull request and merge stay with it;
  anything else gets a new worker, never one reused (not even to merge). A bundle of tickets merged
  in one pull request is one worker's job. Lookup subagents aren't affected.
- **Only this thread's workers are reused**: a worker started by an earlier, settled orchestrator
  thread would report there. For its task, start a new one with a self-contained brief, once the
  old one is idle.
- **`delegate_task`** for work: its own thread the user can open and talk to, it outlives the
  orchestrator, it takes its own model.
- **Where a worker works**: by default `isolation: "worktree"`, its own checkout, so several workers
  can run at once on separate branches and the user's checkout stays as it is. A task the user
  wants to watch live in their running app (`pnpm dev` hot-reloads, `pnpm start` needs a
  restart) works in the user's checkout instead (`isolation: "shared"`), on its branch there:
  only one such worker at a time, and only after `git status` there is clean or the user agrees.
  The brief says which, and a worker in a worktree reads the user's running app (its DevTools
  port) without clicking or changing anything there. A worker in a worktree detaches it when
  done (AGENTS.md), since git lets only one checkout hold a branch.
- **Branches**: each task its own branch from `main`, or from its release branch (Releases). Work that builds on another task starts
  from that task's branch (its parent), or shares it. The brief tells a worker in a new worktree
  to rename its `t3/…` branch to the task's (`git branch -m`), not to create a second one.
- **The brief** is self-contained: the ticket, what done looks like, which docs and code to read
  (the orchestrator has read them; the worker doesn't search for them), what not to touch. The
  worker loads AGENTS.md itself: don't repeat its rules.
- **Attachments**: when the ticket or the user's message has files, the brief names them and tells
  the worker to open them. Check the ticket again when the worker starts: the user adds files to
  Backlog tickets over time.

## The worker's report

Done and nothing to add: one or two lines, naming the check run, its result and the commit
("FAL-12 done on `fix/FAL-12-…`, `pnpm check` passed at a976e2d"). More
lines only for problems, open questions, or what it couldn't check (the game, a mode it couldn't
run). No recap of the diff: the user reads the diff and the thread. A worker commits on its
branch; it pushes, opens a pull request or merges only once the user has approved, as AGENTS.md's
"Git workflow" says.

## Corrections

The user replies in the worker's thread, or the orchestrator sends the feedback there
(`t3_thread_send`): the worker keeps its context and model. A new worker on the same ticket only
when the old one can't go on, or an earlier orchestrator thread started it (Delegating).

## Keeping the orchestrator small

- **Never read a worker's thread** (`t3_thread_read`): its report is enough. For anything more,
  ask the worker for an answer of a few lines (`t3_thread_send`).
- **A merge conflict is the worker's**: abort the merge and have the worker bring its branch up to
  date with `main`. The orchestrator doesn't edit the files itself.
