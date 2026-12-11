import { logger } from '@main/logging/logger';
import { namePage } from '@main/logging/pageNames';
import type { GameViewKey } from '@shared/views/GameViewPlacement';
import { type BrowserWindow, shell, WebContentsView } from 'electron';
import type { GameView } from './GameViews';
import { addDevToolsHotkey, followAltOnMouse, forwardShellKeys } from './shellKeys';

const SITE_URL = 'https://huntera.com.br';

const BACKGROUND_COLOR = '#0b0d10';

export interface GameViewEvents {
  /** A click in the page: its pane takes the focus. */
  onClick(): void;
  onKey(key: GameViewKey): void;
  /** Alt as the page's real mouse events carry it. */
  onAltFromMouse(isHeld: boolean): void;
}

/**
 * A slot's game view. For now (step C3) it shows the site's login page in a session that lives
 * only in memory, so nothing signs in or is kept; step E2 gives each slot its own saved
 * partition (`persist:slotN`, docs/sessions-and-modes.md).
 */
export function createGameView(
  window: BrowserWindow,
  slotId: string,
  isPackaged: boolean,
  events: GameViewEvents,
): GameView {
  const view = new WebContentsView({
    webPreferences: {
      partition: `game-view-${slotId}`,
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
  followAltOnMouse(webContents, events.onAltFromMouse);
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
    isFocused: () => webContents.isFocused(),
    focus: () => webContents.focus(),
    destroy: () => {
      if (!window.isDestroyed()) window.contentView.removeChildView(view);
      if (!webContents.isDestroyed()) webContents.close();
    },
  };
}
