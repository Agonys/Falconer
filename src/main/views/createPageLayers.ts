import type { SavedWindowSpots } from '@features/windowPositions/main';
import type { Changelog } from '@main/changelog/Changelog';
import type { DropHistoryKeeper } from '@main/drops/DropHistoryKeeper';
import { cyclopediaCatalog } from '@main/game/CyclopediaCatalog';
import type { LootFeedEvents } from '@main/game/dispatch/LootFeed';
import { LootSetups, type LootSource } from '@main/game/dispatch/LootSetups';
import { OwnConnections } from '@main/game/own/OwnConnections';
import { createChangelogHandlers } from '@main/ipc/handlers/createChangelogHandlers';
import { createOverlayHandlers } from '@main/ipc/handlers/createOverlayHandlers';
import { listenToGamePages } from '@main/ipc/listenToGamePages';
import { registerInvokeHandlers } from '@main/ipc/registerInvokeHandlers';
import { sendEvent } from '@main/ipc/sendEvent';
import type { GameLibrary } from '@main/library/GameLibrary';
import { Logger } from '@main/logging/Logger';
import type { AppNotification } from '@main/notifications/AppNotification';
import type { CustomSounds } from '@main/notifications/CustomSounds';
import { DailyRewardNotices } from '@main/notifications/DailyRewardNotices';
import { HUNT_RETURN_TITLE, HuntReturnNotices } from '@main/notifications/HuntReturnNotices';
import { InAppNotices } from '@main/notifications/InAppNotices';
import { showAppNotification } from '@main/notifications/showAppNotification';
import type { Settings } from '@main/settings/Settings';
import type { EventChannel, EventPayload } from '@shared/ipc/eventChannels';
import { type NotificationEventId, soundVolume } from '@shared/settings/notificationSettings';
import type { RestartSettings } from '@shared/settings/restartSettings';
import { clockTime } from '@shared/time/clockTime';
import type { GameViewKey } from '@shared/views/GameViewPlacement';
import type { OwnViewEvent } from '@shared/views/OwnViews';
import { SLOT_IDS } from '@shared/workspace/tileOrder';
import type { BrowserWindow } from 'electron';
import { askBeforeClosing } from './askBeforeClosing';
import { createGameView } from './createGameView';
import { createOverlayView } from './createOverlayView';
import { createPaneCovers } from './createPaneCovers';
import { GameViews } from './GameViews';
import { Overlay } from './Overlay';
import { restartCrashedPage } from './restartCrashedPage';
import { SlotSummaries } from './SlotSummaries';
import { TwitchPlayers } from './TwitchPlayers';

/** "Alt down", "full-size 2", "back-to-layout". */
function describeKey(key: GameViewKey): string {
  if (key.key === 'Alt') return `Alt ${key.isDown ? 'down' : 'up'}`;

  const { shortcut } = key;

  return 'tileIndex' in shortcut ? `${shortcut.action} ${shortcut.tileIndex + 1}` : shortcut.action;
}

export interface PageLayers {
  gameViews: GameViews;
  overlay: Overlay;
  ownConnections: OwnConnections;
  twitchPlayers: TwitchPlayers;
  lootSetups: LootSetups;
  slotSummaries: SlotSummaries;
}

/**
 * The pages above the window's own: the game views, and the overlay on top of them. Tells the
 * window what happens in them, since they take the mouse and the keyboard.
 */
export function createPageLayers(
  window: BrowserWindow,
  isPackaged: boolean,
  settings: Settings,
  windowSpots: SavedWindowSpots,
  customSounds: CustomSounds,
  library: GameLibrary,
  restartSettings: RestartSettings,
  drops: DropHistoryKeeper,
  changelog: Changelog,
): PageLayers {
  const send = <Channel extends EventChannel>(
    channel: Channel,
    payload: EventPayload<Channel>,
  ): void => {
    if (!window.isDestroyed()) sendEvent(window.webContents, channel, payload);
  };
  // Whether a page above said Alt is held: the release is logged only then. It's sent anyway, since
  // Alt may be held in the window's own page, which main doesn't hear of; the window ignores a
  // release that changes nothing.
  let isAltDown = false;
  const forwardKey = (from: string) => (key: GameViewKey) => {
    if (key.key === 'Alt') isAltDown = key.isDown;
    // Alt only moves panes around (Alt-drag): worth reading while working on that, not otherwise.
    const logKey = key.key === 'Alt' ? Logger.debug : Logger.info;
    logKey(`${from}: ${describeKey(key)} → window`);
    send('game-views:key', key);
  };
  const letGoOfAlt = (why: string): void => {
    if (isAltDown) Logger.debug(`Alt up (${why}) → window`);
    isAltDown = false;
    send('game-views:key', { key: 'Alt', isDown: false });
  };

  const bringWindowForward = (): void => {
    if (window.isDestroyed()) return;
    if (window.isMinimized()) window.restore();
    window.show();
    window.focus();
  };
  // The app's own sound, played by the window: the same on every system.
  const playSound = async (eventId: NotificationEventId): Promise<void> => {
    const { masterVolume, events } = settings.current.notifications;
    const { sound, volume: eventVolume } = events[eventId];
    const volume = soundVolume(masterVolume, eventVolume);
    if (sound.kind === 'built-in') {
      send('shell:play-sound', { kind: 'built-in', id: sound.id, volume });
      return;
    }

    const bytes = await customSounds.read(sound.file);
    if (bytes) send('shell:play-sound', { kind: 'bytes', bytes, volume });
  };
  const notify = (notification: AppNotification): void => {
    showAppNotification(notification, bringWindowForward);
    playSound(notification.eventId).catch((error: unknown) =>
      Logger.error(`sound for ${notification.eventId} failed`, error),
    );
  };
  const huntReturnNotices = new HuntReturnNotices(
    notify,
    (eventId) => settings.current.notifications.events[eventId].isOn,
  );
  const dailyRewardNotices = new DailyRewardNotices(
    notify,
    () => settings.current.notifications.events.dailyReward.isOn,
  );
  // Settings → Dev mode: past the gathering, but as Notifications' switch for it says.
  const testNotification = (): void => {
    if (!settings.current.notifications.events.capacity.isOn) {
      Logger.info('test notification: "Out of capacity" is off in Notifications, nothing shown');
      return;
    }

    Logger.info('test notification asked for in Settings');
    notify({
      title: HUNT_RETURN_TITLE,
      body: `Test is out of capacity\n${clockTime(new Date())}`,
      slotId: '1',
      eventId: 'capacity',
    });
  };
  // In-app notifications: game events will raise theirs here.
  const inAppNotices = new InAppNotices(
    (notification) => send('shell:in-app-notification', notification),
    (kind) => settings.current.notifications.inApp[kind],
  );
  void customSounds.prune(settings.current);
  // Each slot's account, character and portrait, from both modes.
  const slotSummaries = new SlotSummaries({
    onAccount: (slotId, account) => send('game-views:account', { slotId, account }),
    onCharacter: (slotId, character) => send('game-views:character', { slotId, character }),
    onPortrait: (slotId, portrait) => send('game-views:portrait', { slotId, portrait }),
  });
  // Each slot's loot choices, from the same two sources.
  const lootSetups = new LootSetups({
    onSetup: (slotId, setup) => send('game-views:loot-setup', { slotId, setup }),
    onHunts: (slotId, hunts) => send('game-views:loot-hunts', { slotId, hunts }),
  });
  const lootEvents = (slotId: string, source: LootSource): LootFeedEvents => ({
    onSetup: (setup) => lootSetups.setSetup(slotId, source, setup),
    onHunts: (hunts) => lootSetups.setHunts(slotId, source, hunts),
  });
  const overlayView = createOverlayView(
    window,
    isPackaged,
    // Under Settings the window runs no shortcut, and Settings → Keyboard needs the keys.
    () => (overlay.currentState.kind === 'settings' ? null : settings.current.keyboard),
    forwardKey('overlay'),
  );
  // Minimal mode's Twitch players, one per minimal slot in the game, off screen.
  const twitchPlayers = new TwitchPlayers({
    onPlaying: (slotId, isPlaying) => ownConnections.setTwitchPlaying(slotId, isPlaying),
    onState: (state) => send('twitch-player:state-changed', state),
  });
  // Above the game views, below the overlay (`keepOnTop`).
  const covers = createPaneCovers(window);
  overlayView.raise();
  const gameViews = new GameViews({
    createView: (slotId) => {
      const view = createGameView(window, slotId, isPackaged, {
        onClick: () => send('game-views:focused', { slotId }),
        onKey: forwardKey(`game view ${slotId}`),
        getKeyBindings: () => settings.current.keyboard,
        onCharacter: (character) => slotSummaries.setPageCharacter(slotId, character),
        loot: lootEvents(slotId, 'page'),
        drops,
        onAccount: (account) => slotSummaries.setAccount(slotId, account),
        onPortrait: (portrait) => slotSummaries.setPortrait(slotId, portrait),
        onNoticeDismissed: (id) => send('game-views:notice-dismissed', { id }),
        onHuntReturn: (line, characterName) => huntReturnNotices.add(slotId, characterName, line),
        onDailyReward: (characterName) => dailyRewardNotices.add(slotId, characterName),
        libraryPathOf: (url) => library.pathOf(url),
        keepLibraryFile: (path, bytes) => library.keepFromPage(path, bytes),
        getTweaksState: () => ({
          settings: settings.current.gameViews,
          windowSpots: windowSpots.current,
        }),
      });
      covers.raise();
      overlayView.raise();

      return view;
    },
    focusShell: () => window.webContents.focus(),
    cover: (plan) => covers.show(plan),
    keepOnTop: () => {
      covers.raise();
      overlayView.raise();
    },
  });
  const overlay = new Overlay(overlayView, {
    getWindowBounds: () => {
      const { width, height } = window.getContentBounds();

      return { x: 0, y: 0, width, height };
    },
    restoreKeyboard: () => gameViews.refocus(),
    showModal: (isModal) => send('shell:modal-changed', isModal),
  });

  const exitQuestion = askBeforeClosing(window, overlay, settings);
  cyclopediaCatalog.onChange((cyclopedia) => send('game-views:cyclopedia', { cyclopedia }));
  cyclopediaCatalog.onValuesChange((values) => send('game-views:item-values', values));
  const ownConnections = new OwnConnections(() => gameViews.sites(), {
    onStatus: (status) => send('game-views:own-status', status),
    onCharacter: (slotId, character) => slotSummaries.setOwnCharacter(slotId, character),
    onHuntReturn: (slotId, line, characterName) =>
      huntReturnNotices.add(slotId, characterName, line),
    onDailyRewardOffered: (slotId, characterName) => dailyRewardNotices.add(slotId, characterName),
    // The name and its view go together, as the table that tells them pairs them.
    onView: (slotId, name, view) =>
      send('game-views:own-view', { slotId, name, view } as OwnViewEvent),
    onMapTerrain: (slotId, terrain) => send('game-views:map-terrain', { slotId, terrain }),
    onMapCreatures: (slotId, creatures) => send('game-views:map-creatures', { slotId, creatures }),
    onTwitchWanted: (slotId, isWanted) => twitchPlayers.setOpen(slotId, isWanted),
    lootEvents: (slotId) => lootEvents(slotId, 'own'),
    drops,
  });
  drops.onChange(() => send('drops:changed', null));

  registerInvokeHandlers(overlayView.page, {
    ...createChangelogHandlers(changelog, () => {
      overlay.show({ kind: 'none' });
      send('shell:changelog-closed', null);
    }),
    ...createOverlayHandlers(
      overlay,
      settings,
      {
        closeSettings: () => send('shell:settings-closed', null),
        swapPanes: (swap) => {
          Logger.info('overlay: panes swapped', swap);
          send('shell:panes-swapped', swap);
        },
        answerExit: (answer) => exitQuestion.answer(answer),
        restart: () => exitQuestion.restart(),
        testNotification,
        sampleInAppNotification: () =>
          inAppNotices.raise(
            gameViews.focused ?? SLOT_IDS[0],
            'Test',
            'levelUp',
            'Advanced to level 413.',
          ),
      },
      { window, customSounds },
      restartSettings,
    ),
  });

  restartCrashedPage(overlayView.page, 'overlay', overlayView.load, {
    onGone: () => overlay.pageGone(),
    onBack: () => {
      if (!window.isDestroyed()) overlay.pageBack();
    },
    onGiveUp: () => {
      overlay.pageLost();
      // Neither can be closed from a dead page, and the window holds its shortcuts meanwhile.
      send('shell:settings-closed', null);
      send('shell:changelog-closed', null);
    },
  });

  settings.onChange((changed) => {
    gameViews.applySettings(changed.gameViews);
    send('shell:loot-colors-changed', changed.gameViews.lootColors);
    send('shell:show-frame-rate-changed', changed.gameViews.showFrameRate);
    send('shell:key-bindings-changed', changed.keyboard);
    void customSounds.prune(changed);
  });
  windowSpots.onChange((spots) => gameViews.applyWindowSpots(spots));
  const stopListening = listenToGamePages(
    (pageId) => gameViews.ownsPage(pageId),
    (save) => windowSpots.save(save),
  );
  window.on('resize', () => {
    overlay.fitWindow();
  });
  // The key-up goes to another program: letting go of the window counts as letting go of Alt.
  window.on('blur', () => letGoOfAlt('the window lost focus'));
  window.on('closed', () => {
    stopListening();
    ownConnections.closeAll();
    twitchPlayers.closeAll();
    gameViews.closeAll();
  });

  return { gameViews, overlay, ownConnections, twitchPlayers, lootSetups, slotSummaries };
}
