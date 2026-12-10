import type { InvokeChannel, InvokeResponse } from '@shared/ipc/invokeChannels';
import type { WebContents } from 'electron';
import type { InvokeHandler } from './InvokeHandler';

type InvokeListener<Channel extends InvokeChannel> = (
  event: { sender: WebContents },
  request: unknown,
) => Promise<InvokeResponse<Channel>>;

/**
 * Wraps a handler for `ipcMain.handle`: refuses senders other than the app window (game pages
 * are web content too) and requests that don't match the channel's shape. A refusal rejects
 * the window's `invoke`.
 */
export function createInvokeListener<Channel extends InvokeChannel>(
  channel: Channel,
  handler: InvokeHandler<Channel>,
  isTrustedSender: (sender: WebContents) => boolean,
): InvokeListener<Channel> {
  return async (event, request) => {
    if (!isTrustedSender(event.sender)) throw new Error(`${channel}: not from the app window`);
    if (!handler.isValidRequest(request)) throw new Error(`${channel}: invalid request`);

    return handler.handle(request);
  };
}
