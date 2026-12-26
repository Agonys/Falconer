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
don't move over wholesale: they are reviewed one at a time (Taskora, label `module-review`).

## Documents

Start with [where-to-look.md](where-to-look.md): for a task, which document and which code folder.

Decisions and how things work:

- [architecture.md](architecture.md): processes, how both modes share one core.
- [folders.md](folders.md): where everything is in the code.
- [guides/orchestrator.md](guides/orchestrator.md): the orchestrator, workers, Taskora, models.
- [guides/orchestrator-tools.md](guides/orchestrator-tools.md): the orchestrator's tool names and call shapes.
- [stored-data.md](stored-data.md): the files in the data folder, versions, what is never lost.
- [sessions-and-modes.md](sessions-and-modes.md): sign-in, the slot lifecycle, switching modes.
- [minimal-mode.md](minimal-mode.md): minimal mode as built: our socket, the page, the Map.
- [skill-configurator.md](skill-configurator.md): the action bar in minimal mode (FAL-60): what is
  built, what the messages hold, what is left.
- [layout.md](layout.md): the window: panes, focus, tiles, rail, switching without flicker.
- [insight.md](insight.md): Insight's pages: the Overview, kills per party, loot presets, drops.
- [features.md](features.md): the layers, the area folders, and a page tweak's feature folder.
- [page-tweaks.md](page-tweaks.md): how tweaks get into the game page; one file per tweak.
- [hunt-return-notifications.md](hunt-return-notifications.md): notices when a hunt ends.
- [library.md](library.md): the game's pictures, built on the player's machine.
- [item-tooltip-fields.md](item-tooltip-fields.md): everything known about an item, and the game's tooltip.
- [item-tooltip.md](item-tooltip.md): the item tooltip's design and where its data comes from.
- [protocol-at-runtime.md](protocol-at-runtime.md): protocol values read from the live game.
- [updates.md](updates.md), [packaging.md](packaging.md): updates, installers, releases.

What comes next is on the Taskora board ([guides/orchestrator.md](guides/orchestrator.md)), not in
the docs.

How-to for agents, in [guides/](guides/): running the app, tests, logging, IPC, game messages, code style.

## Rules

The rules in `AGENTS.md` apply. One more: **don't hard-code what the game generates** (message
codes, the mask key, chunk names, minified identifiers). Read them with `pnpm protocol`, or find
them by shape.
