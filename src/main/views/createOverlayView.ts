import { join } from 'node:path';

import { sendEvent } from '@main/ipc/sendEvent';
import { Logger } from '@main/logging/Logger';
import { namePage } from '@main/logging/pageNames';
import type { KeyboardBindings } from '@shared/settings/keyboardBindings';
import type { GameViewKey } from '@shared/views/GameViewPlacement';
import { type BrowserWindow, WebContentsView } from 'electron';
import type { OverlayPage } from './Overlay';
import { addDevToolsHotkey, forwardShellKeys } from './shellKeys';

const TRANSPARENT = '#00000000';

export interface OverlayViewHandle extends OverlayPage {
  /** For its own invoke channels. */
  page: Electron.WebContents;
  /** Its page, loaded again after a crash. */
  load(): Promise<void>;
  /** Back on top, after a game view was added above it. */
  raise(): void;
}

/** A transparent page above the game views (`overlay.html`), hidden until it has something to show. */
export function createOverlayView(
  window: BrowserWindow,
  isPackaged: boolean,
  readBindings: () => KeyboardBindings | null,
  onKey: (key: GameViewKey) => void,
): OverlayViewHandle {
  const view = new WebContentsView({
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true,
      spellcheck: false,
    },
  });
  const { webContents } = view;
  namePage(webContents, 'overlay');
  view.setBackgroundColor(TRANSPARENT);
  view.setVisible(false);
  window.contentView.addChildView(view);

  forwardShellKeys(webContents, readBindings, onKey);
  if (!isPackaged) addDevToolsHotkey(webContents);

  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  const load = (): Promise<void> =>
    devServerUrl
      ? webContents.loadURL(`${devServerUrl}/overlay.html`)
      : webContents.loadFile(join(__dirname, '../renderer/overlay.html'));
  // The page's own failure is logged by did-fail-load; this only keeps the rejection handled.
  load().catch(() => undefined);
  Logger.info('overlay created');

  return {
    page: webContents,
    load,
    setBounds: (bounds) => view.setBounds(bounds),
    setVisible: (isVisible) => view.setVisible(isVisible),
    isFocused: () => webContents.isFocused(),
    focus: () => webContents.focus(),
    showState: (state) => {
      if (!webContents.isDestroyed()) sendEvent(webContents, 'overlay:state-changed', state);
    },
    raise: () => {
      if (!window.isDestroyed()) window.contentView.addChildView(view);
    },
  };
}
