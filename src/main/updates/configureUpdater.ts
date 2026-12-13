import { Logger } from '@main/logging/Logger';
import { autoUpdater } from 'electron-updater';

/** `isFromSource`: checking from source reads dev-app-update.yml instead of the packaged one. */
export function configureUpdater(isFromSource: boolean): void {
  autoUpdater.forceDevUpdateConfig = isFromSource;
  autoUpdater.logger = {
    debug: (message: string) => Logger.debug('updater:', message),
    info: (message?: unknown) => Logger.info('updater:', message),
    warn: (message?: unknown) => Logger.warn('updater:', message),
    error: (message?: unknown) => Logger.error('updater:', message),
  };
  // The offer starts the download once the player sees the update window.
  autoUpdater.autoDownload = false;
  // "Later" still updates: the downloaded version installs when the app quits.
  autoUpdater.autoInstallOnAppQuit = true;
}
