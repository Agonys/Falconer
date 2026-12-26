import type { KeyboardBindings } from '@shared/settings/keyboardBindings';
import type { GameViewKey } from '@shared/views/GameViewPlacement';
import { readShellShortcut } from '@shared/views/readShellShortcut';
import type { WebContents } from 'electron';

const ARRANGE_KEY = 'Alt';
const DEV_TOOLS_KEY = 'F12';

/**
 * For a page above the window's (a game view, the overlay): takes the window's shortcuts from it
 * (docs/layout.md, "Keys"), and lets Alt through while telling the window. With no bindings the
 * page keeps every key: Settings records them.
 */
export function forwardShellKeys(
  page: WebContents,
  readBindings: () => KeyboardBindings | null,
  onKey: (key: GameViewKey) => void,
): void {
  page.on('before-input-event', (event, input) => {
    if (input.key === ARRANGE_KEY) {
      if (input.isAutoRepeat) return;

      onKey({ key: ARRANGE_KEY, isDown: input.type === 'keyDown' });
      return;
    }

    if (input.type !== 'keyDown') return;

    const bindings = readBindings();
    const shortcut = bindings && readShellShortcut(input, bindings);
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
