import type { Logger } from '@main/logging/logger';
import type { InvokeChannel, InvokeResponse } from '@shared/ipc/invokeChannels';
import type { WebContents } from 'electron';
import type { InvokeHandler } from './InvokeHandler';

type InvokeListener<Channel extends InvokeChannel> = (
  event: { sender: WebContents },
  request: unknown,
) => Promise<InvokeResponse<Channel>>;

/**
 * Wraps a handler for `ipcMain.handle`: refuses senders other than the channel's window (game pages
 * are web content too) and requests that don't match the channel's shape. Refusals and handler
 * failures are logged, then reject the window's `invoke`.
 */
export function createInvokeListener<Channel extends InvokeChannel>(
  channel: Channel,
  handler: InvokeHandler<Channel>,
  isTrustedSender: (sender: WebContents) => boolean,
  logger: Logger,
): InvokeListener<Channel> {
  const refuse = (reason: string, details: unknown): never => {
    logger.warn(`${channel}: refused, ${reason}`, details);
    throw new Error(`${channel}: ${reason}`);
  };

  return async (event, request) => {
    if (!isTrustedSender(event.sender)) {
      refuse('not from its window', { sender: event.sender.id });
    }
    if (!handler.isValidRequest(request)) {
      refuse('invalid request', request);
    }

    try {
      return await handler.handle(request as Parameters<typeof handler.handle>[0]);
    } catch (error) {
      logger.error(`${channel}: failed`, error);
      throw error;
    }
  };
}
