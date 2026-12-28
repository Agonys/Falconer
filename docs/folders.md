# Folders

Where things are. Update this when you add, move or rename a folder or a main file. The layers
(who may import whom) are enforced by Biome's `noRestrictedImports` (`biome.json`, `overrides`),
whose messages say why, and by the plugins in `lint/`. Imports across folders use an alias, `./` only
within a folder, never `../` (lint checks it): `@renderer/`, `@main/`, `@core/`, `@shared/`, `@page/`, `@features/`, `@tests/`,
`@scripts/` (tests only). Scripts import with relative paths: node runs them without aliases.

## Repository

- `.claude/skills/orchestrator/`: `/orchestrator`, which starts the orchestrator.
- `.claude/settings.json`: Claude Code hooks and permissions: the hooks (what each does:
  [guides/commands.md](guides/commands.md)), the blocked
  `pnpm dev` / `start`, and ask-first for force push, releases and Taskora deletions
  ([guides/orchestrator.md](guides/orchestrator.md)).
- `README.md`, `CONTRIBUTING.md`, `LICENSE`: the project's front page, its rules for contributors
  and its licence (PolyForm Noncommercial);
  `docs/images/` holds the README's screenshots (WebP, one per file: replace a file to retake it).
- `build/`: packaging resources (`icon.svg` / `icon.png`, `installer.nsh`); the config is
  `electron-builder.config.mjs` ([packaging.md](packaging.md)).
- `install.sh`: Linux install for the current user (`curl` one-liner, `--uninstall`,
  `FALCONER_APPIMAGE=` for a local build).
- `.github/workflows/build.yml`: run by hand; checks, builds the installer and the AppImage,
  publishes them if asked (no / test / release).
- `.githooks/`: the check of a commit's message, on after `pnpm maintainer-setup`.
- `.github/workflows/check.yml`: `pnpm check` on every pull request.
- `lint/`: Biome plugins for what its own rules can't say: no raw `webContents.send` in main, no send
  on the game's socket outside the connection, no import from another feature.
- `scripts/`: developer tools run through `pnpm` (what each does:
  [guides/commands.md](guides/commands.md)), and the helpers and tests that go with them
  (`tests/scripts/`). Never part of the app.
- `tests/`: Vitest, mirroring `src/`, plus `tests/docs/` (feature READMEs have their headings; paths
  and links in the docs lead somewhere); builders in `tests/<area>/support/`
  ([guides/testing.md](guides/testing.md)).

## `src/core/`: game logic, no Electron, DOM or Svelte

Its `package.json` marks it as ES modules, so scripts run its files with node.

- `protocol/`: `FrameCodec` (mask, deflate, batches, `[code, fields]`), `xorMask`, `ProtocolTables`
  (read from the site at runtime, never built in), `extractProtocol` (from the site's scripts, by
  shape).
- `messages/`: `MessageRouter`, `defineHandler`, `MessageProblems` (messages that failed or could
  not be read, counted), `isNoneRead`, one handler per message type in `handlers/`.
- `session/`: `GameSession` (one entry into the game, from a `MessageSource`), `SessionState`, `rebaseDurations` (worn items' time left as the place changes).
- `connection/`: `OwnSocket` (minimal mode's socket), `UnaskedMessage` (what it may send
  without a click), `TwitchWatching`, `BossLeaving`.
- `map/`: `WorldMap`, `readFloorChanges` (minimal mode's Map screen).
- `dispatch/`: `DispatchState`, `dispatchMessages` (minimal mode's "Dispatch loot"), `LootClick`,
  `createLootClickMessage`, `applySentLootMessage` (the loot choices, both modes).
- `depot/`: `DepotState`, `depotMessages` (opening and sorting minimal mode's depot),
  `AccountChestState`, `createAccountChestMessage`, `accountChestPrices` (its Account chest).
- `inventory/`: `ItemClick`, `createItemMessage` (what a click in an item's menu sends),
  `createMoveMessage` (what a drop sends), `createDepotTransferMessage` ("Store" and "Withdraw"),
  `findItem`, `toMessagePlace`, `ItemContainers`.
- `prey/`: `readPrey` (`prey-state`), `rebasePrey`, `isHunting` (minimal mode's Prey screen).
- `dailyReward/`: `DailyRewardOffer` (the day's training weapon, until claimed).
- `training/`: `isInTown` (where training can start), `readSkillPercents` (how far each skill is
  into its level).
- `actionBar/`: `ActionBar` (the bar's and the cooldowns' types), `getActionId`, `readCooldowns` (what a message says is cooling down), `readActionCatalog` (the game's list of actions and which
  are of which kind, from the site's scripts), `readActionTexts` (their descriptions).
- `bosses/`: `DailyBosses` (the daily bosses), `DailyBossRoom` (their rooms, chat and refusals), `createBossRoomMessage` (a click in a room), `DailyBossNotices` (the invitation and "Everyone is ready": `followStartCall` when to ask, `answerBossNotice` a click on one), `dailyBossName`, `dailyBossSeats` and `dailyBossRoomSeats` (what the messages lack), `readRoomBossName` (a boss room's boss).
- `bosstiary/`: `Bosstiary` (its bosses), `createBossDefaultMessage` (a boss's "Default" on the
  Bestiary screen).
- `social/`: `Social` (friends and ignored names), `SocialAction`, `createSocialMessage` (what a
  click on the Social screen sends), `isSocialRefusal`, `readReferralSummary` (the site's
  `/api/referrals` answer) (minimal mode's Social screen).
- `imbuing/`: `ImbuementShrine` (the shrine's offers), `ImbuingAction`,
  `createImbuementMessage` (what a click in the shrine window sends), `countCarried`.
- `market/`: `Market` (the auction house and both traders), `MarketAction`,
  `createMarketMessage` (what the Market screen reads), `TraderTrade`, `createTradeMessage` (a
  confirmed buy or sale with a trader).
- `hunt/`: `HuntEntry` (a hunt about to start), `answerHuntEntry`, `huntRefusals`.
- `guild/`: `Guild`, `GuildAction`, `guildPermissions` (which rank does what, the only place),
  `createGuildMessage` (what a click on the Guild screen sends), `readGuildDetails` and
  `readGuildOfferings` (`guild-info`), `readGuildNotice`, `guildGrowth`, `altarRules`,
  `describePerk`, `describeLogEntry` (minimal mode's Guild screen); `readExpeditionFamilies`
  (which monsters each expedition counts, from the site's scripts).
- `library/`: decoders for the game's pictures ([library.md](library.md)).
- `utils/`: validators.

## `src/main/`: Electron main process

- Top level: `configureApp` (data folder, debug switches only from source, `FALCONER_DEBUG_PORT`,
  `--enable-low-end-device-mode` unless turned off, read from settings.json directly), single
  instance, the window.
- `ipc/`: one handler per invoke channel, each checking its request, grouped by the page that may
  send it (`createInvokeHandlers`, `handlers/createUpdateWindowHandlers`,
  `handlers/createOverlayHandlers`; the clicks of a game area in `handlers/create<Area>Handlers`);
  `createInvokeListener` refuses other senders;
  `listenToGamePages` for the game pages' one message; `sendEvent`, the one way to push a message to
  a window.
- `game/`: reading the game. `PageTap` (regular mode: the page's socket through the DevTools
  protocol), `CharacterReporter`, `followCharacter`, `toInGameCharacter`, `toCharacterSheet`, `toSheetExpeditions`, `toSheetMonsters`, `toSheetRouteMonsters`,
  `ExpeditionFamiliesCatalog`, `CyclopediaCatalog`, `createSiteAccess` (the site's API through a
  slot's page), `askSiteWithoutPage` (the same once that page is closed), `NeedsSiteError` (the
  site wants its own page), `ticketAnswers` (reads a ticket refusal), `readCharacterNames` /
  `readLastPlayedName` (the site's character list), `MessageRecorder`, `runPageTweaks`.
  - `own/`: minimal mode's sockets. `OwnConnections` (which connection each slot has),
    `OwnConnection` (one connect: status, socket, `GameSession`; alone here sends by itself, with
    `OwnTwitch`), `SiteTickets` (a connect's ticket, through the slot's page or without it),
    `MapFeed` and `FloorChanges` (the Map, and its stairs read once a run), `OwnTwitch`,
    `createNodeSocket`, `ConnectionViews` and `SlotView` (what minimal mode's screens are told,
    and were last told).
  - One folder per game area, with its `<Area>Service`: the whole of what the window can do there,
    built by `createAreaServices`. A service clicks through `own/PlayingSlots` (`own/sendClick`)
    and gets what else it needs as the other small interfaces in `own/` (`SlotSiteAccess`, `SlotCharacters`, `InGameSlots`).
    - `battle/`: `BattleService`, `createBattleSettings` (a click on the Map's hunting controls),
      `toHuntingView`.
    - `actionBar/`: `ActionBarService`, `toActionBarView`, `ActionCatalogReader`,
      `createActionBarMessage`, `createActionSetMessage` (a click on the action sets),
      `createImportActionBarMessage`.
    - `bestiary/`: `BestiaryService` (with the Bosstiary), `createBestiaryUnlockMessage`.
    - `bosses/`: `BossService`. `prey/`: `PreyService`. `depot/`: `DepotService`.
    - `dailyReward/`: `DailyRewardService`, `createDailyRewardClaim`.
    - `dispatch/`: `LootService` (the loot choices of both modes, and Dispatch), `LootFeed`,
      `LootSetups`, `toLootSetup`.
    - `guild/`: `GuildService`, `GuildFeed` and `toGuildSummary` (the Guild screen's view).
    - `hunt/`: `HuntService`, `toHuntEntryView`, `stampHuntNotices`, `createHuntActionMessage`,
      `createHuntFavoritesMessage`,
      `toHuntRouteView`, `createHuntRouteMessage`.
    - `inventory/`: `ItemService` (items and training).
    - `imbuing/`: `ImbuingService` (the shrine window's view and clicks).
    - `social/`: `SocialService`, `toPartyCard`, `askReferrals` (the referral window's call).
    - `market/`: `MarketService` (the Market screen's views, reads and trades), `countSellable`.
    - `twitch/`: `TwitchService` (the two Twitch clicks that send a message).
- `savedActions/`: `SavedActions` (the skill window's configured actions), `parseSavedActions`,
  `isActionChange`.
- `killRates/`: `KillRateKeeper` (how fast each character kills in each hunt, `kill-rates.json`),
  `LapCounter` (whole laps of a route)
  and `parseKillRates`.
- `drops/`: `DropHistoryKeeper` (every character's loot), `DropFiles` (`drop-history.json` and
  `item-catalog.json`), `DropData`, `convertLegacyDropHistory`, `parseDropCounts`,
  `parseItemCatalog`, `toCatalogItem`, `DropSink`;
  [insight.md](insight.md#drops).
- `views/`: the native views over the window's page, built by `createPageLayers`: `GameViews`
  (one per regular character; placing, standby, covers), `createGameView`, `openPagePopups` (with
  `isSignInUrl`: Google's sign-in in a child window, other links to the browser), `Overlay` /
  `createOverlayView`, `createPaneCovers`, `shellKeys` (the window's shortcuts and Alt, taken to
  the window), `TwitchPlayers`(minimal mode's players),`askBeforeClosing`,
  `restartCrashedPage`, `SlotSummaries` (what the window is told of each slot, again after a reload).
- `quitOnSignals` (beside `index.ts`): a Linux signal quits without asking.
- `library/`: `GameLibrary`, built on the player's machine ([library.md](library.md)).
- `notifications/`: hunt return notices, `DailyRewardNotices`, `InAppNotices` (the app's own
  cards: `raise`), `showAppNotification` (the system's
  notification) and custom sounds ([hunt-return-notifications.md](hunt-return-notifications.md)).
- `logging/`: `LogFile`, `Logger`, failure and console hooks, `startLogging`.
- `stores/` ([stored-data.md](stored-data.md)): `JsonFileStore` (versioned, sanitised read),
  `BackedUpJsonFile` (with a copy), `writeDurably`, `isEverythingKept`, `migrations` (`Migration`),
  `createStores`: `workspace.json`,
  `settings.json`, `drop-history.json`, `item-catalog.json`, `saved-actions.json`, `window-spots.json` (its code: `src/features/windowPositions/`); `writeFirstSettings` (the first `settings.json`).
- `settings/`: `Settings` (applied, then saved), `sanitizeAppSettings`, `isAppSettings`.
- `updates/`: start-up update window and background updates ([updates.md](updates.md)).

## `src/preload/`

`window.falconer` (`invoke`, `subscribe`, only the channels in `shared/ipc`); `game.ts` for the
game views (`falconerGame.saveWindowSpot`, `showPortrait`); `keepTwitchPlaying.ts` and
`twitchPlayer.ts` for Twitch frames. Each preload is one self-contained file.

## `src/page/` and `src/features/`

- `src/page/`: the game page's runtime, one script run in each game view
  ([page-tweaks.md](page-tweaks.md)): `main.ts`, `BaseController`, `Registry`, `PageSettings`,
  `Logger`; `game/` (finding game code by shape, `GameSceneHook`, `GameStateHook`, `sendLootMessage`), `frames/`
  (`FrameMonitor`), `dom/` (`addStyles`, `DomObserver`, `setStyle`, `getMapRect`).
- `src/features/<feature>/page/`: one page tweak each ([features.md](features.md)).

## `src/shared/`: used by both sides

`ipc/` (channel contract, `FalconerApi`, allowlists), `logging/`, `workspace/` (tracked monsters, string lists, layout and slot
ids, `MarketSpots`, `WorkspacePreferences`), `updates/`, `views/` (`GameViewPlacement`, `readShellShortcut`,
`GameViewCharacter`, `CharacterSheet`, `ItemClick`, `Imbuing`, `OwnViews` and its names, `isOwnViewName`), `overlay/`, `settings/` (`AppSettings`, `restartSettings`, `keyboardBindings`), `sounds/`, `notifications/` (the in-app kinds),
`keyboard/` (a key with its modifiers, the rebindable `shortcuts`, `checkKeyChord`, `formatKeyChord`),
`time/` (`clockTime`: a notification's HH:MM), `twitch/`, `lootColors/` (`pickItemValue`, `getLootColorShadow`),
`actionBar/` (`isActionLocked`, `isSameSavedAction`), `dispatchLoot/` (which items can go where, totals, the hunt's loot preset rows, `planLootCopy`),
`huntEntry/` (`readHuntAction`: what a hunt's button does now; `readRouteStartBlock`: a route's limits and why it can't start),
`lootCode/` (the game's loot code: `encodeLootCode`, `decodeLootCode`),
`bestiary/` (`killsThrough`, `bestiaryUnlockCost`: the stages' kills and price).

## `src/renderer/`: the windows' pages (Svelte 5)

`index.html` (main window), `update.html`, `overlay.html`. Under `src/`:

- `navigation/`: minimal mode's Back and Forward: `ScreenHistory`, what a place is
  (`ScreenLocation`, `readScreenLocation`, `showScreenLocation`) and the steps (`navigateScreens`);
  `focusSearchField`, what Ctrl+F does, `findSearchField`, the field it goes to, and `SearchField`,
  every search field, which shows the key.
- `shell/`: `topBar/` (tiles, a boss room's line `describeBoss`, update badge, layout picker), `rail/` (rail, party panel), `panes/` (with minimal mode's `DailyRewardDialog`, `DailyRewardButton`, `TrainingPanel` and `LeaveCharacterDialog` with its `listLogoutChoices`; `sortForDom` keeps the panes' elements from moving),
  `notices/` (minimal mode's cards at the top right; `InAppNoticeCard`, `noticePaneFor`)
  ([layout.md](layout.md)).
- `screens/`: what a pane shows (`character/` with its windows, the overview's `CharacterSwitcher`, `ItemBoard` (the cells items are dragged and right-clicked in; `chooseClickAction` says what a left click does), an item's menu in `itemMenu/`, dragging in `itemDrag/`, the imbuement shrine in `imbuing/`, the depot window in `depot/` (with `AccountChest`, its second tab), the static layout in `StaticWindows` with the overview's `Static*` parts, Adventures in `adventures/` (`AdventuresScreen`, its `AdventureHeader` with `adventurePageList` of `AdventurePage`s, `AdventureSubTabs` with `adventureSubTabs`, `BossesView` with `BossList`, `BossDetail` and its rooms, `BossRoom` with its `BossRoom*` parts and `StartFightDialog`) with its Hunts in `hunt/`: `HuntScreen`, `CurrentHunt`, `HuntToolbar` and `HuntSwitch` with `list/`,
  `analysis/`, `detail/`, `loot/` and `route/` (the hunt route and the bestiary table of hunts), `map/` (with the skill window in `map/skills/`: `allowedChecks` is what each action may check, `getCooldownGroups`, `findCooldown` and `SkillCooldown` the dock's cooldowns, and the panels beside the dock in `map/hunting/`: `MapVitals`, `HuntingControls`, `describeTargets`), `prey/`, `bestiary/` (with the Bosstiary), `social/`, `market/` (the NPC & Valuables tab and the auction house: offers, my listings, history), `guild/` with `members/`, `offerings/` and `manage/`, `insight/` with `overview/` (party panel, cards, their models), `drops/` and `lootPresets/`, placeholders, the loading panel in `loading/`).
- `overlay/`: `Overlay.svelte`, `SettingsDialog` and `settings/` pages (Keyboard with `fixedKeys`), `ArrangeCovers`,
  `ExitDialog`.
- `updateWindow/`: the update window.
- `stores/`: `$state` stores (`workspace`, `arrangement`, `settings`, `gameViewAreas`,
  `overlayLayer`, `ownConnections`, `ownViews` (every view of minimal mode's sockets, one `SlotViewRecord` each), `huntSearches`, `huntFilters`, `huntPages`, `adventurePages`, `searchTarget` (the field Ctrl+F would go to), `marketPages`, `marketRequests` (its reads on their way), `imbuingWindows` (the shrine window's choices), `huntAnalyses`, `huntRouteDrafts`, `huntKillRates` (the measured laps as last read), `mapCameras`, `cyclopedia`, `bestiaryPages`, `dailyRewards`, `actionBars`, `savedActions`, `lootSetups`, `characterWindows`, `lootColors`, `twitchPlayers`, `updateStatus`, `leaveRequests`; `resetScreenPages`, which the switch to minimal calls).
- `clicks/`: a screen's clicks that keep nothing (`preyClicks`, `imbuingClicks`, `marketClicks`, `socialClicks`, `guildClicks`, `huntEntryClicks`, `huntFavoriteClicks`, `huntRouteClicks`).
- `components/` (no app state; `LoadingSpinner`, the one spinner for anything loading; `ContextMenu`, a menu at the pointer; `closeOnBackdropClick`, the close of a window by the dark area around it; `ChatBox`, a chat's lines and field, the guild's and a boss room's; `AmountInput` in `amountInput/`, every field an amount is typed in, grouped by thousands), `definitions/` (`layouts`, `views`), `types/`, `game/`
  (vocations, health colours), `library/` (icon URLs, item names and descriptions), `utils/` (`Logger`,
  `SwitchTiming`, `playSound`, `formatCompactNumber`), `assets/`.

## Where a new file goes

- A tweak of the game's page: `src/features/<name>/page/` ([guides/adding-a-page-tweak.md](guides/adding-a-page-tweak.md)).
- A game-message handler or the state it fills: `src/core/` ([guides/adding-a-minimal-screen.md](guides/adding-a-minimal-screen.md)).
- A screen or a settings page: `src/renderer/src/screens/` or `overlay/settings/`.
- Something in main with no screen: `src/main/<area>/` ([guides/adding-a-main-feature.md](guides/adding-a-main-feature.md)).
- A type both sides use: `src/shared/`. A setting: [guides/adding-a-setting.md](guides/adding-a-setting.md).
- A new feature folder: [features.md](features.md). A test: the same path under `tests/`.
