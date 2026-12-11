import type { AppUpdateStatus } from '@shared/updates/AppUpdateStatus';
import type { UpdateWindowState } from '@shared/updates/UpdateWindowState';

/** Messages the main process pushes to a window, by channel name, with their payload. */
export interface EventChannels {
  /** The update window's new state: download progress, then ready. */
  'update:state-changed': UpdateWindowState;

  /** An update found while the app runs: download progress, then ready. */
  'app:update-status-changed': AppUpdateStatus;
}

export type EventChannel = keyof EventChannels;

export type EventPayload<Channel extends EventChannel> = EventChannels[Channel];
