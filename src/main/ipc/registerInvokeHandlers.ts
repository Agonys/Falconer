import { logger } from '@main/logging/logger';
import type { InvokeChannel } from '@shared/ipc/invokeChannels';
import { type BrowserWindow, ipcMain } from 'electron';
import type { InvokeHandlers } from './createInvokeHandlers';
import { createInvokeListener } from './createInvokeListener';

/** Answers every invoke channel, for this window only. */
export function registerInvokeHandlers(window: BrowserWindow, handlers: InvokeHandlers): void {
  const isAppWindow = (sender: Electron.WebContents): boolean =>
    sender.id === window.webContents.id;

  const register = <Channel extends InvokeChannel>(channel: Channel): void => {
    ipcMain.handle(channel, createInvokeListener(channel, handlers[channel], isAppWindow, logger));
  };

  const channels = Object.keys(handlers) as InvokeChannel[];
  for (const channel of channels) register(channel);

  logger.info('answering the window on', channels.join(', '));
}
