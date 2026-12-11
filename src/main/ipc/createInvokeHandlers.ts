import type { Stores } from '@main/stores/createStores';
import type { GameViews } from '@main/views/GameViews';
import type { InvokeChannel } from '@shared/ipc/invokeChannels';
import {
  type AppUpdateControls,
  createAppUpdateHandlers,
} from './handlers/createAppUpdateHandlers';
import { createGameViewHandlers } from './handlers/createGameViewHandlers';
import { createWorkspaceHandlers } from './handlers/createWorkspaceHandlers';
import { pingHandler } from './handlers/pingHandler';
import type { InvokeHandler } from './InvokeHandler';

/** The update window's channels; every other one is the app window's. */
export type UpdateWindowChannel = Extract<InvokeChannel, `update:${string}`>;

export type AppWindowChannel = Exclude<InvokeChannel, UpdateWindowChannel>;

/** One handler per channel of a window: a channel without one is a type error. */
export type InvokeHandlers<Channel extends InvokeChannel> = {
  [Name in Channel]: InvokeHandler<Name>;
};

export function createInvokeHandlers(
  stores: Stores,
  updates: AppUpdateControls,
  gameViews: GameViews,
): InvokeHandlers<AppWindowChannel> {
  return {
    'app:ping': pingHandler,
    ...createWorkspaceHandlers(stores),
    ...createAppUpdateHandlers(updates),
    ...createGameViewHandlers(gameViews),
  };
}
