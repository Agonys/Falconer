import type { Logger } from '@main/logging/logger';
import type { Settings } from '@main/settings/Settings';
import type { ExitAnswer } from '@shared/overlay/OverlayState';
import type { BrowserWindow } from 'electron';
import type { Overlay } from './Overlay';

/** Set by a quit the player already asked for (Restart to update): nothing more to confirm. */
let isQuitConfirmed = false;

/** The next close goes ahead without asking. */
export function confirmQuit(): void {
  isQuitConfirmed = true;
}

export interface ExitQuestion {
  answer(answer: ExitAnswer): void;
}

/**
 * Asks "Close the app?" in the overlay before the window closes, as Multiview does: closing ends
 * every game view, and free accounts stop playing with it. Off once "Don't ask again" was ticked
 * (Settings → General brings it back).
 */
export function askBeforeClosing(
  window: BrowserWindow,
  overlay: Overlay,
  settings: Settings,
  logger: Logger,
): ExitQuestion {
  window.on('close', (event) => {
    if (isQuitConfirmed || !settings.current.general.askBeforeClosing) return;

    event.preventDefault();
    if (overlay.currentState.kind === 'exit') return;

    logger.info('close asked: "Close the app?"');
    overlay.askToClose();
  });

  return {
    answer({ shouldClose, dontAskAgain }) {
      if (!shouldClose) {
        logger.info('close cancelled');
        overlay.stopAskingToClose();
        return;
      }

      if (dontAskAgain) {
        const { current } = settings;
        settings.replace({ ...current, general: { ...current.general, askBeforeClosing: false } });
      }
      logger.info('close confirmed', { dontAskAgain });
      confirmQuit();
      window.close();
    },
  };
}
