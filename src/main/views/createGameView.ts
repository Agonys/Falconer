import { join } from 'node:path';

import { attachDevTools } from '@main/game/attachDevTools';
import { followAccount } from '@main/game/followAccount';
import { followCharacter } from '@main/game/followCharacter';
import { keepSignInSaved } from '@main/game/keepSignInSaved';
import { type PageTweaksState, runPageTweaks } from '@main/game/runPageTweaks';
import { logger } from '@main/logging/logger';
import { namePage } from '@main/logging/pageNames';
import type { SiteAccount } from '@shared/views/GameViewAccount';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type { GameViewKey } from '@shared/views/GameViewPlacement';
import { type BrowserWindow, shell, WebContentsView } from 'electron';
import type { GameView } from './GameViews';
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
  /** Who entered or left the game in the page. */
  onCharacter(character: InGameCharacter | null): void;
  /** The account's last character from the site's list, or null once signed out. */
  onAccount(account: SiteAccount | null): void;
  /** What the page's tweaks start with. */
  getTweaksState(): PageTweaksState;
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
      // Only `falconerGame.saveWindowSpot`, on the site (docs/page-tweaks.md).
      preload: join(__dirname, '../preload/game.js'),
      sandbox: true,
      contextIsolation: true,
      backgroundThrottling: false,
      // Nothing here needs it, and it loads dictionaries into every page.
      spellcheck: false,
    },
  });
  const { webContents } = view;
  namePage(webContents, `game view ${slotId}`);
  view.setBackgroundColor(BACKGROUND_COLOR);
  view.setVisible(false);
  window.contentView.addChildView(view);

  webContents.setWindowOpenHandler(({ url }) => {
    logger.info(`game view ${slotId}: link opened in the browser`, url);
    if (/^https?:/.test(url)) void shell.openExternal(url);

    return { action: 'deny' };
  });
  // Not the `focus` event: a page also takes the keyboard by itself, when it loads.
  webContents.on('before-mouse-event', (_event, mouse) => {
    if (mouse.type === 'mouseDown') events.onClick();
  });
  // What the window last asked for. A navigation resets the page's zoom, so it is set again.
  let zoom = 1;
  const applyZoom = (): void => {
    if (webContents.isDestroyed() || webContents.getZoomFactor() === zoom) return;

    webContents.setZoomFactor(zoom);
    logger.info(`game view ${slotId}: zoom ${zoom}`);
  };
  webContents.on('did-finish-load', () => {
    logger.info(`game view ${slotId} loaded`, webContents.getURL());
    applyZoom();
  });
  forwardShellKeys(webContents, events.onKey);
  keepSignInSaved(webContents.session, `slot ${slotId}`, logger);
  const devTools = attachDevTools(webContents, `game view ${slotId}`, logger);
  followCharacter(webContents, devTools, `game view ${slotId}`, logger, events.onCharacter);
  followAccount(
    {
      devTools,
      onRouteChange: (listener) =>
        webContents.on('did-navigate-in-page', (_event, url, isMainFrame) => {
          if (isMainFrame) listener(url);
        }),
    },
    `game view ${slotId}`,
    logger,
    events.onAccount,
  );
  const tweaks = runPageTweaks(webContents, `game view ${slotId}`, events.getTweaksState, logger);
  if (!isPackaged) addDevToolsHotkey(webContents);

  // The page's own failure is logged by did-fail-load; this only keeps the rejection handled.
  webContents.loadURL(SITE_URL).catch(() => undefined);

  return {
    setBounds: (bounds) => view.setBounds(bounds),
    setVisible: (isVisible) => view.setVisible(isVisible),
    setZoom: (nextZoom) => {
      zoom = nextZoom;
      applyZoom();
    },
    pageId: webContents.id,
    bringToFront: () => {
      if (!window.isDestroyed()) window.contentView.addChildView(view);
    },
    waitForSize: (frameCount, timeoutMs) => waitForSize(view, frameCount, timeoutMs),
    applySettings: (settings) => tweaks.applySettings(settings),
    applyWindowSpots: (spots) => tweaks.applyWindowSpots(spots),
    isFocused: () => webContents.isFocused(),
    focus: () => webContents.focus(),
    destroy: () => {
      if (!window.isDestroyed()) window.contentView.removeChildView(view);
      if (!webContents.isDestroyed()) webContents.close();
    },
  };
}
