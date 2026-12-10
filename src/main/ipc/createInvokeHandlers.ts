import type { Stores } from '@main/stores/createStores';
import type { InvokeChannel } from '@shared/ipc/invokeChannels';
import { createWorkspaceHandlers } from './handlers/createWorkspaceHandlers';
import { pingHandler } from './handlers/pingHandler';
import type { InvokeHandler } from './InvokeHandler';

export type InvokeHandlers = { [Channel in InvokeChannel]: InvokeHandler<Channel> };

/** One handler per invoke channel: a channel without one is a type error. */
export function createInvokeHandlers(stores: Stores): InvokeHandlers {
  return {
    'app:ping': pingHandler,
    ...createWorkspaceHandlers(stores),
  };
}
