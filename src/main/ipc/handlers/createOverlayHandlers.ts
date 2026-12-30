import { mkdirSync } from 'node:fs';
import { MessageRecorder } from '@main/game/MessageRecorder';
import type { InvokeHandlers, OverlayChannel } from '@main/ipc/createInvokeHandlers';
import type { InvokeHandler } from '@main/ipc/InvokeHandler';
import { Logger } from '@main/logging/Logger';
import { recordPerformanceTrace } from '@main/logging/recordPerformanceTrace';
import type { CustomSounds } from '@main/notifications/CustomSounds';
import { isAppSettings } from '@main/settings/isAppSettings';
import type { Settings } from '@main/settings/Settings';
import { isExitAnswer, isOverlayState, isPaneSwap } from '@main/views/isOverlayState';
import type { Overlay } from '@main/views/Overlay';
import type { ExitAnswer, PaneSwap } from '@shared/overlay/OverlayState';
import {
  isCustomSoundFile,
  NOTIFICATION_EVENTS,
  type NotificationEventId,
} from '@shared/settings/notificationSettings';
import type { RestartSettings } from '@shared/settings/restartSettings';
import { type BrowserWindow, shell } from 'electron';

/** `createChangelogHandlers`' own. */
type ChangelogChannel = 'overlay:changelog' | 'overlay:close-changelog';

/** What the overlay's buttons and drags ask the window to do. */
export interface OverlayRequests {
  closeSettings(): void;
  swapPanes(swap: PaneSwap): void;
  answerExit(answer: ExitAnswer): void;
  /** Settings' "Restart now": closes the app, asking first if it asks before closing. */
  restart(): void;
  testNotification(): void;
  sampleInAppNotification(): void;
}

const isNull = (request: unknown): request is null => request === null;

function isSoundEventRequest(request: unknown): request is { eventId: NotificationEventId } {
  const eventId = (Object(request) as { eventId?: unknown }).eventId;
  return NOTIFICATION_EVENTS.some(({ id }) => id === eventId);
}

function isSoundFileRequest(request: unknown): request is { file: string } {
  return isCustomSoundFile((Object(request) as { file?: unknown }).file);
}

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
  sounds: { window: BrowserWindow; customSounds: CustomSounds },
  restartSettings: RestartSettings,
): InvokeHandlers<Exclude<OverlayChannel, ChangelogChannel>> {
  return {
    'overlay:state': { isValidRequest: isNull, handle: () => overlay.currentState },
    'overlay:close-settings': {
      isValidRequest: isNull,
      handle: () => {
        overlay.closeSettings();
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
    'overlay:restart-settings': { isValidRequest: isNull, handle: () => restartSettings },
    'overlay:restart': {
      isValidRequest: isNull,
      handle: () => {
        requests.restart();

        return undefined;
      },
    },
    'overlay:choose-sound': {
      isValidRequest: isSoundEventRequest,
      handle: ({ eventId }) => sounds.customSounds.choose(sounds.window, eventId),
    },
    'overlay:read-sound': {
      isValidRequest: isSoundFileRequest,
      handle: ({ file }) => sounds.customSounds.read(file),
    },
    'overlay:test-notification': {
      isValidRequest: isNull,
      handle: () => {
        requests.testNotification();

        return undefined;
      },
    },
    'overlay:sample-in-app-notification': {
      isValidRequest: isNull,
      handle: () => {
        requests.sampleInAppNotification();

        return undefined;
      },
    },
    'overlay:open-recordings': {
      isValidRequest: isNull,
      handle: async () => {
        const folder = MessageRecorder.recordingsFolder;
        mkdirSync(folder, { recursive: true });
        const failure = await shell.openPath(folder);
        if (failure) Logger.warn('recordings folder not opened:', failure);

        return undefined;
      },
    },
    'overlay:record-trace': { isValidRequest: isNull, handle: () => recordPerformanceTrace() },
    'overlay:save-settings': {
      isValidRequest: isAppSettings,
      handle: (nextSettings) => {
        settings.replace(nextSettings);

        return undefined;
      },
    },
  };
}
