import type { GameViewKey } from '@shared/views/GameViewPlacement';
import type { WebContents } from 'electron';

/** The window acts on these even while another page has the keyboard (docs/layout.md). */
const TILE_KEYS = ['F1', 'F2', 'F3', 'F4'];
const ARRANGE_KEY = 'Alt';
const DEV_TOOLS_KEY = 'F12';

/**
 * For a page above the window's (a game view, the overlay): takes F1–F4 from it, and lets Alt
 * through while telling the window.
 */
export function forwardShellKeys(page: WebContents, onKey: (key: GameViewKey) => void): void {
  page.on('before-input-event', (event, input) => {
    if (input.key === ARRANGE_KEY) {
      if (input.isAutoRepeat) return;

      onKey({ key: ARRANGE_KEY, isDown: input.type === 'keyDown' });
      return;
    }

    if (input.type !== 'keyDown') return;

    const hasModifier = input.control || input.alt || input.shift || input.meta;
    if (TILE_KEYS.includes(input.key) && !hasModifier) {
      event.preventDefault();
      onKey({ key: input.key, isDown: true });
    }
  });
}

/**
 * Alt as the page's real mouse events carry it. A drag swallows Alt's key-up, so the first move
 * after it tells whether Alt is still held.
 */
export function followAltOnMouse(page: WebContents, onAlt: (isHeld: boolean) => void): void {
  page.on('before-mouse-event', (_event, mouse) => {
    // A page that appears under a still mouse gets a move that didn't move, and it can't know
    // Alt is down: the key went to another page.
    const isStill = !mouse.movementX && !mouse.movementY;
    const isReal = mouse.type === 'mouseDown' || mouse.type === 'mouseUp';
    if (isReal || (mouse.type === 'mouseMove' && !isStill)) {
      onAlt(mouse.modifiers?.includes('alt') ?? false);
    }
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
