# Falconer: plan and decisions

A desktop client for https://huntera.com.br that runs up to 4 characters side by side. Each
character runs in one of two modes, chosen per character and switchable at any time:

- **Regular**: the game's own page, as in Huntera Multiview, with our tweaks inside it.
- **Minimal**: no game page. The browser is used only to sign in and pick the character. After
  that Falconer opens its own WebSocket to the game server and draws everything with its own UI.

Both modes feed the same decoded message stream into the same session state. Everything we
compute (XP/h, waste, profit, drops, the battle list) works the same in both modes. The modes
differ only in who draws the game and who sends the game messages.

It replaces Huntera Multiview (`~/Workspace/huntera`) and Huntera Light
(`~/Workspace/huntera-light`). Light's protocol core moves over as it is. Multiview's tweaks
don't move over wholesale: they are reviewed one at a time
([module review](planning/module-review.md)).

## Documents

Start with [where-to-look.md](where-to-look.md): for a task, which document and which code folder.

Decisions and how things work:

- [architecture.md](architecture.md): processes, how both modes share one core.
- [folders.md](folders.md): where everything is in the code.
- [guides/orchestrator.md](guides/orchestrator.md): the daily orchestrator, workers, Linear, models.
- [sessions-and-modes.md](sessions-and-modes.md): sign-in, the slot lifecycle, switching modes.
- [minimal-mode.md](minimal-mode.md): minimal mode as built: our socket, the page, the Map.
- [layout.md](layout.md): the window: panes, focus, tiles, rail, switching without flicker.
- [insight.md](insight.md): Insight's pages: the Overview, kills per party.
- [features.md](features.md): the feature module contract.
- [page-tweaks.md](page-tweaks.md): how tweaks get into the game page; one file per tweak.
- [hunt-return-notifications.md](hunt-return-notifications.md): notices when a hunt ends.
- [library.md](library.md): the game's pictures, built on the player's machine.
- [protocol-at-runtime.md](protocol-at-runtime.md): protocol values read from the live game.
- [updates.md](updates.md), [packaging.md](packaging.md): updates, installers, releases.

Planning, in [planning/](planning/), only when asked what comes next:

- [optimization-plan.md](optimization-plan.md): cheaper agent starts, feature folders, in phases.
- [planning/steps.md](planning/steps.md): the steps left.
- [planning/module-review.md](planning/module-review.md): every Multiview module, with its fate.
- [planning/open-questions.md](planning/open-questions.md): what to check against the real game.
- [planning/agent-startup-costs.md](planning/agent-startup-costs.md): the evidence behind the plan.

How-to for agents, in [guides/](guides/): running the app, tests, logging, IPC, game messages, code style.

## Rules carried over

The rules in `AGENTS.md` apply (display aid only, at most 4 slots, test only with the most
recently active character). One more: **don't hard-code what the game generates** (message
codes, the mask key, chunk names, minified identifiers). Read them with `pnpm protocol`, or find
them by shape.
