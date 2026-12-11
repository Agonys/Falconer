import { createOverlayHandlers } from '@main/ipc/handlers/createOverlayHandlers';
import { registerInvokeHandlers } from '@main/ipc/registerInvokeHandlers';
import { logger } from '@main/logging/logger';
import type { GameViewKey } from '@shared/views/GameViewPlacement';
import type { BrowserWindow } from 'electron';
import { createGameView } from './createGameView';
import { createOverlayView } from './createOverlayView';
import { GameViews } from './GameViews';
import { Overlay } from './Overlay';
import { followAltOnMouse } from './shellKeys';

export interface PageLayers {
  gameViews: GameViews;
  overlay: Overlay;
}

/**
 * The pages above the window's own: the game views, and the overlay on top of them. Tells the
 * window what happens in them, since they take the mouse and the keyboard.
 */
export function createPageLayers(window: BrowserWindow, isPackaged: boolean): PageLayers {
  const send: Electron.WebContents['send'] = (channel, ...payload) => {
    if (!window.isDestroyed()) window.webContents.send(channel, ...payload);
  };
  const forwardKey = (from: string) => (key: GameViewKey) => {
    logger.info(`${from}: ${key.key} ${key.isDown ? 'down' : 'up'} → window`);
    send('game-views:key', key);
  };
  const letGoOfAlt = (why: string): void => {
    logger.info(`Alt up (${why}) → window`);
    send('game-views:key', { key: 'Alt', isDown: false });
  };
  // Only one case needs the mouse: a drag under the Alt covers swallowed Alt's key-up, and the
  // covers would stay. Any other Alt change comes as a key.
  const followAlt = (from: string) => (isHeld: boolean) => {
    if (!isHeld && overlay.currentState.kind === 'arrange') letGoOfAlt(`${from} mouse`);
  };

  const overlayView = createOverlayView(window, isPackaged, forwardKey('overlay'));
  followAltOnMouse(overlayView.page, followAlt('overlay'));
  const gameViews = new GameViews(
    {
      createView: (slotId) => {
        const view = createGameView(window, slotId, isPackaged, {
          onClick: () => send('game-views:focused', { slotId }),
          onKey: forwardKey(`game view ${slotId}`),
          onAltFromMouse: followAlt(`game view ${slotId}`),
          onCharacter: (character) => send('game-views:character', { slotId, character }),
        });
        overlayView.raise();

        return view;
      },
      focusShell: () => window.webContents.focus(),
    },
    logger,
  );
  const overlay = new Overlay(
    overlayView,
    {
      getWindowBounds: () => {
        const { width, height } = window.getContentBounds();

        return { x: 0, y: 0, width, height };
      },
      restoreKeyboard: () => gameViews.refocus(),
    },
    logger,
  );

  registerInvokeHandlers(
    overlayView.page,
    createOverlayHandlers(overlay, {
      closeSettings: () => send('shell:settings-closed', null),
      swapPanes: (swap) => {
        logger.info('overlay: panes swapped', swap);
        send('shell:panes-swapped', swap);
      },
    }),
  );

  window.on('resize', () => overlay.fitWindow());
  // The key-up goes to another program: letting go of the window counts as letting go of Alt.
  window.on('blur', () => letGoOfAlt('the window lost focus'));
  window.on('closed', () => gameViews.closeAll());

  return { gameViews, overlay };
}
