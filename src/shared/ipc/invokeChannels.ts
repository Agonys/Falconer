import type { ExitAnswer, OverlayState, PaneSwap } from '@shared/overlay/OverlayState';
import type { AppSettings } from '@shared/settings/AppSettings';
import type { NotificationEventId, SoundChoice } from '@shared/settings/notificationSettings';
import type { AppUpdateStatus } from '@shared/updates/AppUpdateStatus';
import type { UpdateWindowState } from '@shared/updates/UpdateWindowState';
import type { GameViewPlacement } from '@shared/views/GameViewPlacement';
import type { WorkspacePreferences } from '@shared/workspace/WorkspacePreferences';

/**
 * Requests the windows send and the main process answers, by channel name. A channel added here
 * must get a handler in main/ipc (`update:*` in the update window's, the rest in the app
 * window's), or the build fails.
 */
export interface InvokeChannels {
  /** Checks the bridge: main answers at once with the time it got the request. */
  'app:ping': {
    request: { sentAtMs: number };
    response: { sentAtMs: number; answeredAtMs: number };
  };

  /** The remembered layout and rail, asked once before the window first draws. */
  'workspace:load': { request: null; response: WorkspacePreferences };

  /** Remembers them; sent whenever one of them changes. */
  'workspace:save': { request: WorkspacePreferences; response: undefined };

  /** Where each slot's game view goes; sent whenever a pane moves, resizes or changes. */
  'game-views:place': { request: GameViewPlacement[]; response: undefined };

  /** The focused pane changed in the window: its game page, if it shows one, takes the keyboard. */
  'game-views:focus': { request: { slotId: string }; response: undefined };

  /** What the overlay shows above the game views: Settings, the Alt covers or nothing. */
  'shell:set-overlay': { request: OverlayState; response: undefined };

  /** The overlay page's state when it loads; changes come as `overlay:state-changed`. */
  'overlay:state': { request: null; response: OverlayState };

  /** Settings closed in the overlay (×, Escape). */
  'overlay:close-settings': { request: null; response: undefined };

  /** A pane dropped on another under the Alt covers: the same swap as a tile drag. */
  'overlay:swap-panes': { request: PaneSwap; response: undefined };

  /** The settings, when the Settings window opens. */
  'overlay:settings': { request: null; response: AppSettings };

  /** A setting changed in the Settings window: all of them, applied to the game views and saved. */
  'overlay:save-settings': { request: AppSettings; response: undefined };
  /** Settings → Notifications' upload button: the system's file dialog, the file copied in. */
  'overlay:choose-sound': {
    request: { eventId: NotificationEventId };
    response: Extract<SoundChoice, { kind: 'custom' }> | null;
  };

  /** A custom sound's bytes, for its preview; null when it's gone. */
  'overlay:read-sound': { request: { file: string }; response: Uint8Array | null };

  /** Settings → Dev mode's test button: a sample notification with its sound. */
  'overlay:test-notification': { request: null; response: undefined };

  /** Settings → Dev mode: the system's file manager on logs/messages/. */
  'overlay:open-recordings': { request: null; response: undefined };

  /** "Close the app?" answered: close, and with `dontAskAgain` never ask again; or cancel. */
  'overlay:answer-exit': { request: ExitAnswer; response: undefined };

  /** The update badge's status when the window loads; changes come as `app:update-status-changed`. */
  'app:update-status': { request: null; response: AppUpdateStatus };

  /** The badge's "Restart": main asks to confirm, then installs the downloaded version. */
  'app:restart-to-update': { request: null; response: undefined };

  /** The update window's state when its page loads; changes come as `update:state-changed`. */
  'update:state': { request: null; response: UpdateWindowState };

  /** "Later": opens the app; a download keeps going and installs when the app quits. */
  'update:later': { request: null; response: undefined };

  /** "Update & restart": installs the downloaded version and starts it. */
  'update:install': { request: null; response: undefined };
}

export type InvokeChannel = keyof InvokeChannels;

export type InvokeRequest<Channel extends InvokeChannel> = InvokeChannels[Channel]['request'];

export type InvokeResponse<Channel extends InvokeChannel> = InvokeChannels[Channel]['response'];
