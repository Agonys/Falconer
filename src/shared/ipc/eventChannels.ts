import type { AppUpdateStatus } from '@shared/updates/AppUpdateStatus';
import type { UpdateWindowState } from '@shared/updates/UpdateWindowState';
import type { GameViewKey } from '@shared/views/GameViewPlacement';

/** Messages the main process pushes to a window, by channel name, with their payload. */
export interface EventChannels {
  /** The update window's new state: download progress, then ready. */
  'update:state-changed': UpdateWindowState;

  /** A click in this slot's game page: its pane takes the focus. */
  'game-views:focused': { slotId: string };

  /** F1–F4 and Alt from a game page that has the keyboard. */
  'game-views:key': GameViewKey;

  /** An update found while the app runs: download progress, then ready. */
  'app:update-status-changed': AppUpdateStatus;
}

export type EventChannel = keyof EventChannels;

export type EventPayload<Channel extends EventChannel> = EventChannels[Channel];
