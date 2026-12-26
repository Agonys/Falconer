# Where to look, by task

Read your area's document, not all of `docs/`. Always useful: [folders.md](folders.md)
(layers, import aliases), [architecture.md](architecture.md) (how both modes share a core).
[README.md](README.md) lists every document.

Entry format, one line per task, so a new area is added the same way: **Task** → doc · code folder
(a part that doesn't exist is left out; a feature's README replaces its doc).

- **A page tweak's feature folder** → [features.md](features.md), the feature's README · `src/features/<name>/` (the pilot: `windowPositions`)
- **A game-page tweak (regular mode)** → [guides/adding-a-page-tweak.md](guides/adding-a-page-tweak.md), [page-tweaks.md](page-tweaks.md) · `src/features/<name>/`
- **A stored file, renaming a key, lost data** → [stored-data.md](stored-data.md) · `src/main/stores/`
- **A setting** → [guides/adding-a-setting.md](guides/adding-a-setting.md) · `src/shared/settings/` · `src/main/settings/` · `src/renderer/src/overlay/settings/`
- **A game message, handler or minimal-mode screen** → [guides/game-messages.md](guides/game-messages.md), [guides/adding-a-minimal-screen.md](guides/adding-a-minimal-screen.md) · `src/core/messages/handlers/`
- **A main-only feature (no screen)** → [guides/adding-a-main-feature.md](guides/adding-a-main-feature.md) · `src/main/`
- **Window, panes, rail, switching views** → [layout.md](layout.md) · `src/renderer/src/shell/` · `src/main/views/`
- **Sign-in, slots, modes** → [sessions-and-modes.md](sessions-and-modes.md) · `src/main/game/`
- **Minimal mode (socket, Adventures (hunts, bosses), Map, Prey, Bestiary, Social, Guild, Market, Twitch)** → [minimal-mode.md](minimal-mode.md) · `src/core/connection/` · `src/renderer/src/screens/map/`, `adventures/`, `hunt/`, `prey/`, `bestiary/`, `social/`, `guild/`, `market/` · `src/core/guild/`
- **The action bar (skill window)** → [skill-configurator.md](skill-configurator.md) · `src/renderer/src/screens/map/skills/` · `src/core/actionBar/`
- **Insight** → [insight.md](insight.md) · `src/renderer/src/screens/insight/`
- **The game's pictures** → [library.md](library.md) · `src/main/library/` · `src/core/library/`
- **Hunt return notices, in-app notifications** → [hunt-return-notifications.md](hunt-return-notifications.md) · `src/main/notifications/` · `src/features/inAppNotices/`
- **Updates, installers, releases** → [updates.md](updates.md), [packaging.md](packaging.md) · `src/main/updates/`
- **An IPC channel** → [guides/ipc.md](guides/ipc.md) · `src/main/ipc/`
- **Tests** → [guides/testing.md](guides/testing.md) · `tests/`
- **Orchestrating, delegating, the board (Taskora), models** → [guides/orchestrator.md](guides/orchestrator.md) · `.claude/settings.json` · `scripts/checkModelChoice.mts`
- **Logs** → [guides/logging.md](guides/logging.md) · `src/main/logging/`
- **What comes next** → the Taskora board, through the orchestrator ([guides/orchestrator.md](guides/orchestrator.md))
