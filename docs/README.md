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
([module review](module-review.md)).

## Documents

| File                                             | What                                                                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| [naming.md](naming.md)                           | Why "Falconer", and the alternatives                                                        |
| [architecture.md](architecture.md)               | Processes, folders, how both modes share one core                                           |
| [sessions-and-modes.md](sessions-and-modes.md)   | Sign-in, the slot lifecycle, switching modes                                                |
| [layout.md](layout.md)                           | The window: panes (1 / 2 / 4), focus, tiles, rail, what each mode shows                     |
| [features.md](features.md)                       | The feature module contract: how one feature serves both modes                              |
| [module-review.md](module-review.md)             | Every Multiview module, with a proposed fate                                                |
| [page-tweaks.md](page-tweaks.md)                 | How tweaks get into the game page, settings, and each tweak's reasons                       |
| [steps.md](steps.md)                             | The implementation, step by step: one branch each, with what "done" means and what it needs |
| [roadmap.md](roadmap.md)                         | Phases, in order, with what "done" means for each                                           |
| [packaging.md](packaging.md)                     | Installers, the installed app's data folder and lock-down                                   |
| [updates.md](updates.md)                         | Update window on start, a check every 15 minutes                                            |
| [protocol-at-runtime.md](protocol-at-runtime.md) | Client version, mask key and message codes read from the live game, no browser              |
| [library.md](library.md)                         | The game's pictures (items, outfits, spells), built and kept on the player's machine        |
| [open-questions.md](open-questions.md)           | What has to be checked against the real game before it's built                              |

## Rules carried over

- **Display aid only.** One click of the player sends at most one game message. Nothing is sent
  on a timer or in reaction to a server message, except the protocol's own `authenticate`,
  `ping` and `client-ready`, and `twitch-watching` while minimal mode's Twitch player really
  plays, as the game's own Twitch window sends it (decided with the user, 2026-12-14). No
  automation.
- **Never more than 4 slots**: the game's per-person limit.
- **Don't hard-code what the game generates**: message codes, the mask key, chunk names,
  minified identifiers. Read them with `pnpm protocol`, or find them by shape.
- **Test only with the most recently active character** (the top of the character list), unless
  the user names another. Entering with any other logs the one in game off wherever it plays.
- Versioning, code style and the git workflow are in `AGENT.md`.
