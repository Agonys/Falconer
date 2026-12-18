# The orchestrator

One thread a day plans, delegates and tracks; workers do the work. Why: a session's cost grows with
its context on every call, and one long session cost more than all the others together
([agent-startup-costs.md](../planning/agent-startup-costs.md)). Short workers and a thin
orchestrator keep every context small.

## Roles

- **Orchestrator**: one thread a day, on Sonnet at medium. Reads the board and the docs, writes
  briefs, starts one worker at a time, tells the user what is ready. Doesn't implement, except a
  trivial edit that costs less than a worker's start.
- **Worker**: one task, one branch. Investigates, changes, tests, commits on its branch, reports.
- **User**: reviews every change, tests in the game, decides what is done, merges.

## Starting the day

The user starts it, in a new thread, with `/orchestrator` (`.claude/skills/orchestrator/`): when
they sit down, not on a schedule, since a thread left idle loses its cache and loads it all again
on the first reply. Never yesterday's thread: reloading a long context costs more than starting
fresh. It reads, in this order and nothing more: the open issues' titles on the board,
`git log --oneline -10`, `git branch`. Then it proposes the day's plan and waits for the user.
Start a fresh one too after a long break, or once its context grows past about 100k: everything
it needs is on the board.

## The board (Linear)

Team **Falconer**, issues `FAL-<n>`; the server is `linear-server`, set up for this folder only, so
only the orchestrator in the main checkout has it.

- At the start, list open issues by title only; open one issue in full only to brief its worker.
- The orchestrator may create issues, change their status and comment (`save_issue`,
  `save_comment`). Deleting, sharing, merging diffs and releases are blocked in
  `.claude/settings.json`.
- An issue's comment holds the worker's thread link and branch, so a later day picks it up.
- A branch carries its issue's id: `fix/FAL-12-tooltip-width`.

## Models and effort

- **Lookup** (where X is, a log, a game message): Haiku, low, native subagent.
- **Small fix** (1–2 files, clear cause, text, style, docs): Haiku, medium, `delegate_task`.
- **Normal feature or bug** across files: Sonnet, medium, `delegate_task`.
- **Hard** (unclear bug, protocol, cross-area refactor, performance): Opus, medium,
  `delegate_task`, only after the user agrees.
- **Correction**: the same thread and model, a reply in the worker's thread.

Never ultracode or fast mode: they burn tokens fast. Never high or max effort or Fable without
the user's yes. If Haiku fails a task, the next try is on Sonnet. A hook enforces the list:
`scripts/modelChoiceHook.mts`, set in `.claude/settings.json`, blocks `delegate_task`,
`t3_thread_configure`, `t3_thread_launch`, `create_threads` and `Agent` calls outside it, and a `delegate_task` that leaves out its model or
effort (left out, the child inherits this thread's model; Sonnet's effort defaults to high).

## Delegating

- **Native subagent** (`Agent`) for a lookup that answers once: nothing to continue, no thread.
- **`delegate_task`** for work: its own thread the user can open and talk to, it outlives the
  orchestrator, it takes its own model. `isolation: "shared"` and one worker at a time; a
  worktree only when the user wants two at once.
- **Branches**: each task its own branch from `main`. Work that builds on another task starts
  from that task's branch (its parent), or shares it.
- **The brief** is self-contained: the issue, what done looks like, which docs and code to read
  (the orchestrator has read them; the worker doesn't search for them), what not to touch. The
  worker loads AGENTS.md itself: don't repeat its rules.

## The worker's report

Done and nothing to add: one or two lines ("FAL-12 done on `fix/FAL-12-…`, tests pass"). More
lines only for problems, open questions, or what it couldn't check (the game, a mode it couldn't
run). No recap of the diff, no REQUIRED MANUAL VERIFICATION block: the user reads the diff and the
thread. A worker commits on its branch; it never pushes or merges.

## Corrections

The user replies in the worker's thread, or the orchestrator sends the feedback there
(`t3_thread_send`): the worker keeps its context and model. A new worker only when the old one
can't go on.
