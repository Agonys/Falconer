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
- **Minimal mode: socket, reconnect, worlds, Twitch** → [minimal-mode/connection.md](minimal-mode/connection.md) · `src/core/connection/` · `src/main/game/own/`
- **Minimal mode: Character screen** → [minimal-mode/character.md](minimal-mode/character.md) · `src/renderer/src/screens/character/`
- **Minimal mode: items, Dispatch loot, depot, Account chest** → [minimal-mode/items.md](minimal-mode/items.md) · `src/renderer/src/screens/character/` · `src/core/inventory/` · `src/core/depot/` · `src/core/dispatch/`
- **Minimal mode: imbuement shrine** → [minimal-mode/imbuement-shrine.md](minimal-mode/imbuement-shrine.md) · `src/renderer/src/screens/character/imbuing/` · `src/core/imbuing/`
- **Minimal mode: daily reward, training** → [minimal-mode/daily-reward.md](minimal-mode/daily-reward.md) · `src/core/dailyReward/` · `src/core/training/`
- **Minimal mode: Adventures, bosses** → [minimal-mode/adventures.md](minimal-mode/adventures.md) · `src/renderer/src/screens/adventures/` · `src/core/bosses/`
- **Minimal mode: list of hunts, analysis** → [minimal-mode/hunt.md](minimal-mode/hunt.md) · `src/renderer/src/screens/hunt/`
- **Minimal mode: hunt route** → [minimal-mode/route.md](minimal-mode/route.md) · `src/renderer/src/screens/hunt/route/`
- **Minimal mode: a hunt’s details, start, notices, loot preset** → [minimal-mode/hunt-details.md](minimal-mode/hunt-details.md) · `src/renderer/src/screens/hunt/detail/` · `src/renderer/src/screens/hunt/loot/`
- **Minimal mode: Map** → [minimal-mode/map.md](minimal-mode/map.md) · `src/renderer/src/screens/map/` · `src/core/map/`
- **Minimal mode: Prey** → [minimal-mode/prey.md](minimal-mode/prey.md) · `src/renderer/src/screens/prey/` · `src/core/prey/`
- **Minimal mode: Bestiary, Bosstiary** → [minimal-mode/bestiary.md](minimal-mode/bestiary.md) · `src/renderer/src/screens/bestiary/` · `src/core/bosstiary/`
- **Minimal mode: Social** → [minimal-mode/social.md](minimal-mode/social.md) · `src/renderer/src/screens/social/` · `src/core/social/`
- **Minimal mode: Guild** → [minimal-mode/guild.md](minimal-mode/guild.md) · `src/renderer/src/screens/guild/` · `src/core/guild/`
- **Minimal mode: Market** → [minimal-mode/market.md](minimal-mode/market.md) · `src/renderer/src/screens/market/` · `src/core/market/`
- **Minimal mode: Back and Forward** → [minimal-mode/back-and-forward.md](minimal-mode/back-and-forward.md) · `src/renderer/src/navigation/`
- **The action bar (skill window)** → [skill-configurator.md](skill-configurator.md) · `src/renderer/src/screens/map/skills/` · `src/core/actionBar/`
- **Insight** → [insight.md](insight.md) · `src/renderer/src/screens/insight/`
- **The game's pictures** → [library.md](library.md) · `src/main/library/` · `src/core/library/`
- **Hunt return notices, in-app notifications** → [hunt-return-notifications.md](hunt-return-notifications.md) · `src/main/notifications/` · `src/features/inAppNotices/`
- **Updates, installers, releases** → [updates.md](updates.md), [packaging.md](packaging.md) · `src/main/updates/`
- **The changelog, its lines and window** → [updates.md](updates.md), "Changelog" · `src/main/changelog/` · `src/shared/changelog/`
- **An IPC channel** → [guides/ipc.md](guides/ipc.md) · `src/main/ipc/`
- **Tests** → [guides/testing.md](guides/testing.md) · `tests/`
- **Orchestrating, delegating, the board (Taskora), models** → [guides/orchestrator.md](guides/orchestrator.md) · `.claude/settings.json` · `scripts/checkModelChoice.mts`
- **Logs** → [guides/logging.md](guides/logging.md) · `src/main/logging/`
- **What comes next** → the Taskora board, through the orchestrator ([guides/orchestrator.md](guides/orchestrator.md))
