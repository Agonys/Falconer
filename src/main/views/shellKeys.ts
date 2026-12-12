import type { GameViewKey } from '@shared/views/GameViewPlacement';
import { readShellShortcut } from '@shared/views/readShellShortcut';
import type { WebContents } from 'electron';

const ARRANGE_KEY = 'Alt';
const DEV_TOOLS_KEY = 'F12';

/**
 * For a page above the window's (a game view, the overlay): takes the window's shortcuts from it
 * (F1–F4, Ctrl+1–4, Ctrl+` or Ctrl+0), and lets Alt through while telling the window.
 */
export function forwardShellKeys(page: WebContents, onKey: (key: GameViewKey) => void): void {
  page.on('before-input-event', (event, input) => {
    if (input.key === ARRANGE_KEY) {
      if (input.isAutoRepeat) return;

      onKey({ key: ARRANGE_KEY, isDown: input.type === 'keyDown' });
      return;
    }

    if (input.type !== 'keyDown') return;

    const shortcut = readShellShortcut(input);
    if (!shortcut) return;

    event.preventDefault();
    if (!input.isAutoRepeat) onKey({ key: 'shortcut', shortcut });
  });
}

/** Development only: F12 opens the page's own DevTools. */
export function addDevToolsHotkey(page: WebContents): void {
  page.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.key !== DEV_TOOLS_KEY) return;

    event.preventDefault();
    page.toggleDevTools();
  });
}
