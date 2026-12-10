import type { InvokeChannel } from '@shared/ipc/invokeChannels';
import { pingHandler } from './handlers/pingHandler';
import type { InvokeHandler } from './InvokeHandler';

/** One handler per invoke channel: a channel without one is a type error. */
export const INVOKE_HANDLERS: { [Channel in InvokeChannel]: InvokeHandler<Channel> } = {
  'app:ping': pingHandler,
};
