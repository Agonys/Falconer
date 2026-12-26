import { join } from 'node:path';
import type { HuntReturn } from '@core/session/SessionState';
import type { DropSink } from '@main/drops/DropSink';
import { attachDevTools } from '@main/game/attachDevTools';
import { createSiteAccess } from '@main/game/createSiteAccess';
import type { LootFeedEvents } from '@main/game/dispatch/LootFeed';
import { followAccount } from '@main/game/followAccount';
import { followCharacter } from '@main/game/followCharacter';
import { keepSignInSaved } from '@main/game/keepSignInSaved';
import { type PageTweaksState, runPageTweaks } from '@main/game/runPageTweaks';
import { collectPageFiles } from '@main/library/collectPageFiles';
import { Logger } from '@main/logging/Logger';
import { namePage } from '@main/logging/pageNames';
import { DISMISS_NOTICE_CHANNEL, PORTRAIT_CHANNEL } from '@shared/ipc/gamePageChannels';
import type { KeyboardBindings } from '@shared/settings/keyboardBindings';
import type { SiteAccount } from '@shared/views/GameViewAccount';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type { GameViewKey } from '@shared/views/GameViewPlacement';
import { isPortrait } from '@shared/views/portrait';
import { type BrowserWindow, WebContentsView } from 'electron';
import type { GameView } from './GameViews';
import { openPagePopups } from './openPagePopups';
import { restartCrashedPage } from './restartCrashedPage';
import { addDevToolsHotkey, forwardShellKeys } from './shellKeys';

const SITE_URL = 'https://huntera.com.br';

const BACKGROUND_COLOR = '#0b0d10';

/** innerWidth and innerHeight round the view's size over the zoom. */
const SIZE_TOLERANCE_PX = 2;
/** Its own world: the page's scripts can't wrap what it calls. */
const MEASURE_WORLD_ID = 1001;

/**
 * Once the page has the view's size at its zoom and has drawn `frameCount` frames at it, as in
 * Multiview (`waitForViewSize`); or after `timeoutMs`, or at once for a page that is gone.
 */
function waitForSize(view: WebContentsView, frameCount: number, timeoutMs: number): Promise<void> {
  const { webContents } = view;
  if (webContents.isDestroyed()) return Promise.resolve();

  const { width, height } = view.getBounds();
  const zoom = webContents.getZoomFactor();
  const code = `new Promise((resolve) => {
    let framesAtSize = 0;
    const isSized = () =>
      Math.abs(innerWidth - ${width / zoom}) <= ${SIZE_TOLERANCE_PX} &&
      Math.abs(innerHeight - ${height / zoom}) <= ${SIZE_TOLERANCE_PX};
    const onFrame = () => {
      framesAtSize = isSized() ? framesAtSize + 1 : 0;
      if (framesAtSize >= ${frameCount}) resolve();
      else requestAnimationFrame(onFrame);
    };
    requestAnimationFrame(onFrame);
  })`;
  const sized = webContents.executeJavaScriptInIsolatedWorld(MEASURE_WORLD_ID, [{ code }]).then(
    () => undefined,
    () => undefined,
  );
  const timedOut = new Promise<void>((resolve) => setTimeout(resolve, timeoutMs));

  return Promise.race([sized, timedOut]);
}

export interface GameViewEvents {
  /** A click in the page: its pane takes the focus. */
  onClick(): void;
  onKey(key: GameViewKey): void;
  /** The shortcuts the window takes from the page. */
  getKeyBindings(): KeyboardBindings;
  /** Who entered or left the game in the page. */
  onCharacter(character: InGameCharacter | null): void;
  /** A "… heading back to the city" line from the page's socket. */
  onHuntReturn(line: HuntReturn, characterName: string, huntName: string | null): void;
  /** The page's socket was told a daily reward can be claimed. */
  onDailyReward(characterName: string): void;
  /** The page's loot choices and hunt catalog, from its socket. */
  loot: LootFeedEvents;
  /** Where the page's socket tells its character's loot. */
  drops: DropSink;
  /** The account's last character from the site's list, or null once signed out. */
  onAccount(account: SiteAccount | null): void;
  /** The character's portrait, as the game drew it in its header (a PNG data URL). */
  onPortrait(portrait: string): void;
  /** A click on an in-app notification card in the page. */
  onNoticeDismissed(id: number): void;
  /** Where a URL the page loads belongs in the library, and keeping it (`collectPageFiles`). */
  libraryPathOf(url: string): string | null;
  keepLibraryFile(path: string, bytes: Uint8Array): void;
  /** What the page's tweaks start with. */
  getTweaksState(): Omit<PageTweaksState, 'zoom'>;
}

/**
 * A slot's game view: the site in the slot's own saved partition (`persist:slot-N`,
 * docs/sessions-and-modes.md), so a sign-in survives a restart. A slot's partition never
 * changes, which keeps at most four accounts in the app.
 */
export function createGameView(
  window: BrowserWindow,
  slotId: string,
  isPackaged: boolean,
  events: GameViewEvents,
): GameView {
  const view = new WebContentsView({
    webPreferences: {
      partition: `persist:${slotId}`,
      // Only `falconerGame.saveWindowSpot` and `showPortrait`, on the site (docs/page-tweaks.md).
      preload: join(__dirname, '../preload/game.js'),
      sandbox: true,
      contextIsolation: true,
      backgroundThrottling: false,
      // The preload also runs in the game's Twitch player frame (keepTwitchPlaying.ts); it
      // gives frames no Node either way.
      nodeIntegrationInSubFrames: true,
      // Nothing here needs it, and it loads dictionaries into every page.
      spellcheck: false,
    },
  });
  const { webContents } = view;
  namePage(webContents, `game view ${slotId}`);
  // This page's own messages only: the slot is known without asking which page sent it.
  webContents.ipc.on(PORTRAIT_CHANNEL, (event, portrait: unknown) => {
    if (event.senderFrame !== webContents.mainFrame || !isPortrait(portrait)) {
      Logger.warn(`${PORTRAIT_CHANNEL}: refused, not a portrait from game view ${slotId}`);
      return;
    }
    Logger.info(`game view ${slotId}: portrait updated`);
    events.onPortrait(portrait);
  });
  webContents.ipc.on(DISMISS_NOTICE_CHANNEL, (event, id: unknown) => {
    if (event.senderFrame !== webContents.mainFrame || !Number.isInteger(id)) {
      Logger.warn(`${DISMISS_NOTICE_CHANNEL}: refused, not a card from game view ${slotId}`);
      return;
    }
    events.onNoticeDismissed(id as number);
  });
  view.setBackgroundColor(BACKGROUND_COLOR);
  view.setVisible(false);
  window.contentView.addChildView(view);

  openPagePopups(window, webContents, `game view ${slotId}`);
  // Not the `focus` event: a page also takes the keyboard by itself, when it loads.
  webContents.on('before-mouse-event', (_event, mouse) => {
    if (mouse.type === 'mouseDown') events.onClick();
  });
  // What the window last asked for. A navigation resets the page's zoom, so it is set again.
  let zoom = 1;
  let hasLoaded = false;
  let markLoaded = (): void => undefined;
  const loaded = new Promise<void>((resolve) => {
    markLoaded = resolve;
  });
  const applyZoom = (): void => {
    if (webContents.isDestroyed() || webContents.getZoomFactor() === zoom) return;

    webContents.setZoomFactor(zoom);
    Logger.info(`game view ${slotId}: zoom ${zoom}`);
  };
  webContents.on('did-finish-load', () => {
    Logger.info(`game view ${slotId} loaded`, webContents.getURL());
    hasLoaded = true;
    markLoaded();
    applyZoom();
  });
  // A page that can't load shows Chromium's error page: nothing more to wait for.
  webContents.once('did-fail-load', (_event, _code, _description, _url, isMainFrame) => {
    if (isMainFrame) markLoaded();
  });
  webContents.once('destroyed', () => markLoaded());
  forwardShellKeys(webContents, events.getKeyBindings, events.onKey);
  keepSignInSaved(webContents.session, `slot ${slotId}`);
  let isInGame = false;
  const site = createSiteAccess(webContents, `game view ${slotId}`, () => isInGame);
  const devTools = attachDevTools(webContents, `game view ${slotId}`);
  collectPageFiles(devTools, `game view ${slotId}`, events.libraryPathOf, events.keepLibraryFile);
  const lootClicks = followCharacter(
    webContents,
    devTools,
    `game view ${slotId}`,
    (character) => {
      isInGame = character !== null;
      events.onCharacter(character);
    },
    events.onHuntReturn,
    events.loot,
    events.drops,
    events.onDailyReward,
  );
  followAccount(
    {
      devTools,
      onRouteChange: (listener) =>
        webContents.on('did-navigate-in-page', (_event, url, isMainFrame) => {
          if (isMainFrame) listener(url);
        }),
    },
    `game view ${slotId}`,
    events.onAccount,
    (characters) => site.rememberCharacters(characters),
  );
  const tweaks = runPageTweaks(webContents, `game view ${slotId}`, () => ({
    ...events.getTweaksState(),
    zoom,
  }));
  if (!isPackaged) addDevToolsHotkey(webContents);
  restartCrashedPage(webContents, `game view ${slotId}`, () => webContents.loadURL(SITE_URL));

  // The page's own failure is logged by did-fail-load; this only keeps the rejection handled.
  webContents.loadURL(SITE_URL).catch(() => undefined);

  return {
    setBounds: (bounds) => view.setBounds(bounds),
    setVisible: (isVisible) => view.setVisible(isVisible),
    setZoom: (nextZoom) => {
      if (nextZoom !== zoom) tweaks.applyZoom(nextZoom);
      zoom = nextZoom;
      applyZoom();
    },
    pageId: webContents.id,
    site,
    clickLoot: (click) => lootClicks.clickLoot(click),
    setHuntFavorite: (huntId, isFavorite) => lootClicks.setHuntFavorite(huntId, isFavorite),
    hasLoaded: () => hasLoaded,
    whenLoaded: () => loaded,
    bringToFront: () => {
      if (!window.isDestroyed()) window.contentView.addChildView(view);
    },
    sendToBack: () => {
      // Index 0 is the bottom of the window's views; a view already there only moves.
      if (!window.isDestroyed()) window.contentView.addChildView(view, 0);
    },
    waitForSize: (frameCount, timeoutMs) => waitForSize(view, frameCount, timeoutMs),
    // A view brought from standby already has its size: this is its next frame.
    waitForNextFrame: (timeoutMs) => waitForSize(view, 1, timeoutMs),
    applySettings: (settings) => tweaks.applySettings(settings),
    applyWindowSpots: (spots) => tweaks.applyWindowSpots(spots),
    showNotices: (notices) => tweaks.showNotices(notices),
    isFocused: () => webContents.isFocused(),
    focus: () => webContents.focus(),
    reload: () => {
      if (!webContents.isDestroyed()) webContents.reload();
    },
    destroy: () => {
      if (!window.isDestroyed()) window.contentView.removeChildView(view);
      if (!webContents.isDestroyed()) webContents.close();
    },
  };
}
