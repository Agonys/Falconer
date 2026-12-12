import { createOverlayHandlers } from '@main/ipc/handlers/createOverlayHandlers';
import { listenToGamePages } from '@main/ipc/listenToGamePages';
import { registerInvokeHandlers } from '@main/ipc/registerInvokeHandlers';
import { logger } from '@main/logging/logger';
import type { Settings } from '@main/settings/Settings';
import type { SavedWindowSpots } from '@main/windowSpots/SavedWindowSpots';
import type { GameViewKey } from '@shared/views/GameViewPlacement';
import type { BrowserWindow } from 'electron';
import { askBeforeClosing } from './askBeforeClosing';
import { createGameView } from './createGameView';
import { createOverlayView } from './createOverlayView';
import { createPaneCovers } from './createPaneCovers';
import { GameViews } from './GameViews';
import { Overlay } from './Overlay';

/** "Alt down", "full-size 2", "back-to-layout". */
function describeKey(key: GameViewKey): string {
  if (key.key === 'Alt') return `Alt ${key.isDown ? 'down' : 'up'}`;

  const { shortcut } = key;

  return 'tileIndex' in shortcut ? `${shortcut.action} ${shortcut.tileIndex + 1}` : shortcut.action;
}

export interface PageLayers {
  gameViews: GameViews;
  overlay: Overlay;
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
): PageLayers {
  const send: Electron.WebContents['send'] = (channel, ...payload) => {
    if (!window.isDestroyed()) window.webContents.send(channel, ...payload);
  };
  const forwardKey = (from: string) => (key: GameViewKey) => {
    logger.info(`${from}: ${describeKey(key)} → window`);
    send('game-views:key', key);
  };
  const letGoOfAlt = (why: string): void => {
    logger.info(`Alt up (${why}) → window`);
    send('game-views:key', { key: 'Alt', isDown: false });
  };

  const overlayView = createOverlayView(window, isPackaged, forwardKey('overlay'));
  // Above the game views, below the overlay (`keepOnTop`).
  const covers = createPaneCovers(window);
  overlayView.raise();
  const gameViews = new GameViews(
    {
      createView: (slotId) => {
        const view = createGameView(window, slotId, isPackaged, {
          onClick: () => send('game-views:focused', { slotId }),
          onKey: forwardKey(`game view ${slotId}`),
          onCharacter: (character) => send('game-views:character', { slotId, character }),
          onAccount: (account) => send('game-views:account', { slotId, account }),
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

  const exitQuestion = askBeforeClosing(window, overlay, settings, logger);

  registerInvokeHandlers(
    overlayView.page,
    createOverlayHandlers(overlay, settings, {
      closeSettings: () => send('shell:settings-closed', null),
      swapPanes: (swap) => {
        logger.info('overlay: panes swapped', swap);
        send('shell:panes-swapped', swap);
      },
      answerExit: (answer) => exitQuestion.answer(answer),
    }),
  );

  settings.onChange((changed) => gameViews.applySettings(changed.gameViews));
  windowSpots.onChange((spots) => gameViews.applyWindowSpots(spots));
  const stopListening = listenToGamePages(
    (pageId) => gameViews.ownsPage(pageId),
    (save) => windowSpots.save(save),
    logger,
  );
  window.on('resize', () => overlay.fitWindow());
  // The key-up goes to another program: letting go of the window counts as letting go of Alt.
  window.on('blur', () => letGoOfAlt('the window lost focus'));
  window.on('closed', () => {
    stopListening();
    gameViews.closeAll();
  });

  return { gameViews, overlay };
}
