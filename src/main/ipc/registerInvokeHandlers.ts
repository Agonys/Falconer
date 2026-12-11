import { logger } from '@main/logging/logger';
import { getPageName } from '@main/logging/pageNames';
import type { InvokeChannel } from '@shared/ipc/invokeChannels';
import { ipcMain, type WebContents } from 'electron';
import type { InvokeHandlers } from './createInvokeHandlers';
import { createInvokeListener } from './createInvokeListener';

/** Answers these channels for this page only (a window's, or a view's), until it's gone. */
export function registerInvokeHandlers<Channel extends InvokeChannel>(
  page: WebContents,
  handlers: InvokeHandlers<Channel>,
): void {
  const windowName = getPageName(page);
  const isOwnWindow = (sender: WebContents): boolean => sender.id === page.id;

  const register = <Name extends Channel>(channel: Name): void => {
    ipcMain.handle(channel, createInvokeListener(channel, handlers[channel], isOwnWindow, logger));
  };

  const channels = Object.keys(handlers) as Channel[];
  for (const channel of channels) register(channel);
  logger.info(`answering the ${windowName} on`, channels.join(', '));

  page.once('destroyed', () => {
    for (const channel of channels) ipcMain.removeHandler(channel);
    logger.info(`stopped answering the ${windowName}`);
  });
}
