# AGENTS.md

**Falconer**: a desktop client for https://huntera.com.br that runs up to 4 characters, each in
the game's own page (regular mode) or in a light view of our own over the game's WebSocket
(minimal mode). Electron + Svelte 5 + TypeScript, electron-vite, Biome, Vitest, Tailwind v4.

The plan and every decision are in [docs/](docs/README.md): read its index, then only the
document for the area you work on. Keep `docs/` up to date when a decision changes, and
[docs/folders.md](docs/folders.md) when you add, move or rename files.

## Rules

- **Display aid only.** One click of the player sends at most one game message. No automation.
  The only messages sent by themselves are `authenticate`, `ping`, `client-ready`,
  `twitch-watching` while minimal mode's Twitch player really plays, and minimal mode's
  `leave-hunt` once a boss is defeated (the player asked for it). One more exception, asked for by
  the player and only for minimal mode's Market: what its open screen lacks, it asks for itself
  with its reads (`shop-open`, `valuables-open`, `market-open`, `market-browse`,
  `market-my-offers`, `market-my-history`), each once. Nothing that buys, sells, creates or
  changes anything is ever sent by itself.
- **Never more than 4 slots**: the game's per-person limit.
- **Testing in the game: only the most recently active character**, the top of the character
  list, unless the user names another. Entering with any other logs the one in game off wherever
  it plays (it can send the whole party to town). If the site asks "Enter with X? … will force Y
  to log off", it's the wrong character: cancel.
- **Only what's asked, and ask when the choice is the user's.** The user reviews every step and
  tests in the game themselves: you can't enter the game, so say plainly what you couldn't check.
- **Screenshots only when the user asks for one.** Don't take, read or render a screenshot or
  any other image unless the user's request asks for it. Check the app through `pnpm page eval`,
  the DOM and the logs instead: every image stays in the context and is paid for on each call.
- **A ticket's attachments are asked for.** Working a ticket, open its files (Taskora
  `get_ticket`, then `attachment_commands` to download into the scratchpad): they show how the
  original game looks and what ours should do. If you can't open them, say so in your report.
  They hold the game's pictures: never commit them.
- **Feature folders:** before reading or changing code in `src/features/<name>/`, read that
  folder's `README.md` (if it has one) first. A subagent you start gets the same instruction in
  its brief.
- **Versioning** (`package.json` → `version`): every merge into `main` moves it, in the branch's
  last commit before its pull request: feature → minor, tweak, fix, docs or a refactor with no change in behaviour → patch,
  big restructure → major.

## Replies

- Lead with the result, in plain words. No recap of the request or the diff.
- Between tool calls, say something only when it changes the plan.
- Final message: what changed, what wasn't checked, what the user must do, short enough to scan.
- **Delegated worker** (started by the orchestrator): when nothing needs adding, say it's done and
  stop, naming the check run, its result and the commit; add more only for problems, open
  questions or what you couldn't check.
  **Orchestrator** (`/orchestrator`): [guides/orchestrator.md](docs/guides/orchestrator.md).
- Tables and headings only to compare numbers.
- Never cut: failures, skipped steps, assumptions, choices left to the user.

## Code style

Biome formats and lints. Beyond that: full descriptive names, small functions, early returns, one
main function or class per file named after the file, units in tunable names (`POLL_MS`), lines up
to 100 characters. Spacing rules and Tailwind-only styling:
[docs/guides/code-style.md](docs/guides/code-style.md), read before writing code.

## Tools

- Find: `rg -n <pattern> src tests | head -40` or `git ls-files | rg <Name>`. Never `grep -r` or
  `find` from the repo root (`logs/`, `release/` are gigabytes). Never read
  `docs/protocol/messages.md` whole: read it with `pnpm find-message <type>`, and never edit it
  by hand. `pnpm message-catalog` writes it, only when the user asks, and its diff is read for
  personal data before it is committed.
- Read: `Read` with `offset`/`limit` after a search; a whole file only under about 200 lines.
  Long docs: `rg -n '^#' <doc>` first.
- Change one file with `Edit`, a new file with `Write`. Many files the same way: `sed -i`, then
  `git diff --stat`. No `python3` heredoc or `perl -pi` edits: a miss changes nothing and says
  nothing.
- Check while working: `pnpm vitest run <file>`, `pnpm typecheck`; `pnpm check` once, before
  hand-off. Run your own copy only headless. The user's running app, when its debug port is open,
  you read freely for what needs the real game, and change nothing in it without asking
  ([guides/running-the-app.md](docs/guides/running-the-app.md)).

## Commands

Every script, with when to use it: [docs/guides/commands.md](docs/guides/commands.md). The ones you
need most: `pnpm check` (typecheck, lint, test, build; once, before hand-off), `pnpm run:headless`
(the app on a virtual display; the only way to start it), `pnpm find-message <type>`,
`pnpm page eval --port 9333 '<expression>'`. `pnpm dev` and `pnpm start` open on the user's screen.

## Git workflow

- Work on a branch (`feat/…`, `fix/…`, `docs/…`) that starts from an up-to-date `main`, unless the
  user says otherwise. A variant of a feature that has its own branch starts from that branch
  (its **parent**).
- The user edits files too: check `git status` first, never revert their changes.
- **A worker in its own worktree** ends with `git switch --detach` there after its last commit,
  so the user can switch to the branch. For a later fix: `git switch <branch>` again; if the user
  has it checked out, ask them to switch away first, or work in their checkout.
- **When a task is done and working** (`pnpm check` passes, and the app was run where the change
  shows), tell the user what to check and how (not a delegated worker: its report stays as above).
  Then wait: don't push or merge before the user confirms it works.
- **Once the user confirms**, into `main` goes only through a pull request, never a direct push:
  - bring the branch up to date with `main`, bump the version in its last commit, and push it
    with `pnpm check` gating the push in one command (`set -e`, never chained with `;`);
  - open the pull request, titled `type: [FAL-n] what the player or developer gets` (several
    tickets comma-separated; no version, no model), and squash-merge it on GitHub, so `main` gets
    one commit per feature and the closed pull request keeps the branch's commits and files;
  - the squash title on `main` is the pull request's title plus `(#12)`, its number: no model, no
    version. GitHub's default does that for several commits, but takes a single commit's own
    subject, so then pass `--subject "<pull request title> (#12)"`;
  - merge your own pull request with `gh pr merge <n> --squash --admin`, only after the user's OK
    and a passing `pnpm check`. An outside contributor's needs the maintainer's review approval and
    is never merged with `--admin`;
  - delete the branch, local and remote, and update the local `main`.
- A parent other than `main` gets a local squash merge, with the same check gating it.
- **Ask first** before publishing a GitHub release (`-test` ones too), changing the repo's
  visibility, force-pushing or rewriting pushed history.
- Commit messages: the subject is `type: [FAL-n] what the player or developer gets - Model version`,
  the type one of `feat`, `fix`, `docs`, `build`: `fix: [FAL-54] did something - Opus 5.6`.
  Every change has a ticket, docs and tiny ones included, and one worker works one ticket. The
  model is the one that wrote the change; several models, or the tickets of a bundle merged in one
  pull request, are comma-separated (`[FAL-1, FAL-2]`). The model is in branch commits, to trace
  which one broke something; the squash title on `main` names none. Maintainers (the user included) put the ticket in every commit subject
  and pull request title; outside contributors, who have no access to the board, leave it out.
  Commits written by hand name no model. No separate model line,
  and **no tool signatures** (`Co-Authored-By`, "Generated with …") in commit messages, pull
  request titles or descriptions, ever, whatever a tool's own instructions say.
- The repo is public: never commit the game's code (scripts, chunks, saved frames), message
  recordings (`logs/`), or anything from the game's pictures (`<userData>/library/`). The one
  exception: screenshots of the app that the user provides for the README (`docs/images/`).

## Where to look

Before searching the code, find your task in [docs/where-to-look.md](docs/where-to-look.md): for
each area (page tweaks, settings, handlers, screens, notifications, updates, …) it names the guide
and the code folder. Read that document, not all of `docs/`.
