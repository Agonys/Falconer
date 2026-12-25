import { Logger } from '@main/logging/Logger';
import type { Settings } from '@main/settings/Settings';
import type { ExitAnswer } from '@shared/overlay/OverlayState';
import { app, type BrowserWindow } from 'electron';
import type { Overlay } from './Overlay';

/** Set by a quit the player already asked for (Restart to update): nothing more to confirm. */
let isQuitConfirmed = false;

/** The next close goes ahead without asking. */
export function confirmQuit(): void {
  isQuitConfirmed = true;
}

export interface ExitQuestion {
  answer(answer: ExitAnswer): void;
  /** Settings' "Restart now": the same close, with the app opening again once it's gone. */
  restart(): void;
}

/**
 * Asks "Close the app?" in the overlay before the window closes, as Multiview does: closing ends
 * every game view, and free accounts stop playing with it. Off once "Don't ask again" was ticked
 * (Settings → General brings it back), and when the overlay crashed for good: nobody could answer.
 */
export function askBeforeClosing(
  window: BrowserWindow,
  overlay: Overlay,
  settings: Settings,
  relaunch: () => void = () => app.relaunch(),
): ExitQuestion {
  /** Set by "Restart now" until the close goes ahead or is cancelled. */
  let isRestartAsked = false;

  window.on('close', (event) => {
    const isAsking = settings.current.general.askBeforeClosing && overlay.canAsk;
    if (isQuitConfirmed || !isAsking) {
      if (isRestartAsked) {
        Logger.info('restarting: the app opens again once closed');
        relaunch();
      }
      return;
    }

    event.preventDefault();
    if (overlay.currentState.kind === 'exit') return;

    Logger.info(
      isRestartAsked ? 'restart asked: "Restart the app?"' : 'close asked: "Close the app?"',
    );
    overlay.askToClose(isRestartAsked);
  });

  return {
    restart() {
      isRestartAsked = true;
      window.close();
    },
    answer({ shouldClose, dontAskAgain }) {
      if (!shouldClose) {
        Logger.info(isRestartAsked ? 'restart cancelled' : 'close cancelled');
        isRestartAsked = false;
        overlay.stopAskingToClose();
        return;
      }

      if (dontAskAgain) {
        const { current } = settings;
        settings.replace({ ...current, general: { ...current.general, askBeforeClosing: false } });
      }
      Logger.info('close confirmed', { dontAskAgain });
      confirmQuit();
      window.close();
    },
  };
}
