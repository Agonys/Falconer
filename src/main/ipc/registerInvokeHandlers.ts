import type { InvokeChannel } from '@shared/ipc/invokeChannels';
import { type BrowserWindow, ipcMain } from 'electron';
import { createInvokeListener } from './createInvokeListener';
import { INVOKE_HANDLERS } from './invokeHandlers';

/** Answers every invoke channel, for this window only. */
export function registerInvokeHandlers(window: BrowserWindow): void {
  const isAppWindow = (sender: Electron.WebContents): boolean =>
    sender.id === window.webContents.id;

  const register = <Channel extends InvokeChannel>(channel: Channel): void => {
    ipcMain.handle(channel, createInvokeListener(channel, INVOKE_HANDLERS[channel], isAppWindow));
  };

  for (const channel of Object.keys(INVOKE_HANDLERS) as InvokeChannel[]) register(channel);
}
