import type { InvokeHandlers, OverlayChannel } from '@main/ipc/createInvokeHandlers';
import type { InvokeHandler } from '@main/ipc/InvokeHandler';
import { isAppSettings } from '@main/settings/isAppSettings';
import type { Settings } from '@main/settings/Settings';
import { isExitAnswer, isOverlayState, isPaneSwap } from '@main/views/isOverlayState';
import type { Overlay } from '@main/views/Overlay';
import type { ExitAnswer, PaneSwap } from '@shared/overlay/OverlayState';

/** What the overlay's buttons and drags ask the window to do. */
export interface OverlayRequests {
  closeSettings(): void;
  swapPanes(swap: PaneSwap): void;
  answerExit(answer: ExitAnswer): void;
}

const isNull = (request: unknown): request is null => request === null;

/** The window sets what the overlay shows. */
export function createSetOverlayHandler(overlay: Overlay): InvokeHandler<'shell:set-overlay'> {
  return {
    isValidRequest: isOverlayState,
    handle: (state) => {
      overlay.show(state);

      return undefined;
    },
  };
}

/** The overlay page's own channels. */
export function createOverlayHandlers(
  overlay: Overlay,
  settings: Settings,
  requests: OverlayRequests,
): InvokeHandlers<OverlayChannel> {
  return {
    'overlay:state': { isValidRequest: isNull, handle: () => overlay.currentState },
    'overlay:close-settings': {
      isValidRequest: isNull,
      handle: () => {
        requests.closeSettings();

        return undefined;
      },
    },
    'overlay:swap-panes': {
      isValidRequest: isPaneSwap,
      handle: (swap) => {
        requests.swapPanes(swap);

        return undefined;
      },
    },
    'overlay:answer-exit': {
      isValidRequest: isExitAnswer,
      handle: (answer) => {
        requests.answerExit(answer);

        return undefined;
      },
    },
    'overlay:settings': { isValidRequest: isNull, handle: () => settings.current },
    'overlay:save-settings': {
      isValidRequest: isAppSettings,
      handle: (nextSettings) => {
        settings.replace(nextSettings);

        return undefined;
      },
    },
  };
}
