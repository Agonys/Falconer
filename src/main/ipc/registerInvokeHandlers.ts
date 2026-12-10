import { logger } from '@main/logging/logger';
import { getPageName } from '@main/logging/pageNames';
import type { InvokeChannel } from '@shared/ipc/invokeChannels';
import { type BrowserWindow, ipcMain } from 'electron';
import type { InvokeHandlers } from './createInvokeHandlers';
import { createInvokeListener } from './createInvokeListener';

/** Answers these channels for this window only, until it closes. */
export function registerInvokeHandlers<Channel extends InvokeChannel>(
  window: BrowserWindow,
  handlers: InvokeHandlers<Channel>,
): void {
  const windowName = getPageName(window.webContents);
  const isOwnWindow = (sender: Electron.WebContents): boolean =>
    sender.id === window.webContents.id;

  const register = <Name extends Channel>(channel: Name): void => {
    ipcMain.handle(channel, createInvokeListener(channel, handlers[channel], isOwnWindow, logger));
  };

  const channels = Object.keys(handlers) as Channel[];
  for (const channel of channels) register(channel);
  logger.info(`answering the ${windowName} on`, channels.join(', '));

  window.once('closed', () => {
    for (const channel of channels) ipcMain.removeHandler(channel);
    logger.info(`stopped answering the ${windowName}`);
  });
}
