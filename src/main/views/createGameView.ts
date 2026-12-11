import { logger } from '@main/logging/logger';
import { namePage } from '@main/logging/pageNames';
import type { GameViewKey } from '@shared/views/GameViewPlacement';
import { type BrowserWindow, shell, WebContentsView } from 'electron';
import type { GameView } from './GameViews';

const SITE_URL = 'https://huntera.com.br';

/** The window acts on these even while a game page has the keyboard (docs/layout.md). */
const TILE_KEYS = ['F1', 'F2', 'F3', 'F4'];
const ARRANGE_KEY = 'Alt';
const DEV_TOOLS_KEY = 'F12';

const BACKGROUND_COLOR = '#0b0d10';

export interface GameViewEvents {
  /** A click in the page: its pane takes the focus. */
  onClick(): void;
  onKey(key: GameViewKey): void;
}

/**
 * Takes F1–F4 from the page, and lets Alt through while telling the window: the page may use
 * Alt itself.
 */
function forwardShellKeys(view: WebContentsView, events: GameViewEvents): void {
  view.webContents.on('before-input-event', (event, input) => {
    if (input.key === ARRANGE_KEY) {
      if (input.isAutoRepeat) return;

      events.onKey({ key: ARRANGE_KEY, isDown: input.type === 'keyDown' });
      return;
    }

    if (input.type !== 'keyDown') return;

    const hasModifier = input.control || input.alt || input.shift || input.meta;
    if (TILE_KEYS.includes(input.key) && !hasModifier) {
      event.preventDefault();
      events.onKey({ key: input.key, isDown: true });
    }
  });
}

/** Development only: F12 opens the page's own DevTools. */
function addDevToolsHotkey(view: WebContentsView): void {
  view.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.key !== DEV_TOOLS_KEY) return;

    event.preventDefault();
    view.webContents.toggleDevTools();
  });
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
  webContents.on('did-finish-load', () =>
    logger.info(`game view ${slotId} loaded`, webContents.getURL()),
  );
  forwardShellKeys(view, events);
  if (!isPackaged) addDevToolsHotkey(view);

  // The page's own failure is logged by did-fail-load; this only keeps the rejection handled.
  webContents.loadURL(SITE_URL).catch(() => undefined);

  return {
    setBounds: (bounds) => view.setBounds(bounds),
    setVisible: (isVisible) => view.setVisible(isVisible),
    isFocused: () => webContents.isFocused(),
    focus: () => webContents.focus(),
    destroy: () => {
      if (!window.isDestroyed()) window.contentView.removeChildView(view);
      if (!webContents.isDestroyed()) webContents.close();
    },
  };
}
