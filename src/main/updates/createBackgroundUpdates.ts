import { sendEvent } from '@main/ipc/sendEvent';
import { Logger } from '@main/logging/Logger';
import { confirmQuit } from '@main/views/askBeforeClosing';
import type { BrowserWindow } from 'electron';
import { autoUpdater } from 'electron-updater';
import { type BackgroundUpdater, BackgroundUpdates } from './BackgroundUpdates';
import { checkForUpdate } from './checkForUpdate';
import { readUpdateBadgeDevMode, UPDATE_BADGE_DEV_VARIABLE } from './readUpdateBadgeDevMode';

/** Nobody waits on a check while the app runs, so it may take longer than the start's. */
const RUNNING_CHECK_TIMEOUT_MS = 60_000;

const SAMPLE_VERSION = '9.9.9';
const SAMPLE_PERCENT = 42;

const electronUpdater: BackgroundUpdater = {
  check: () => checkForUpdate(() => autoUpdater.checkForUpdates(), RUNNING_CHECK_TIMEOUT_MS),
  download: () => autoUpdater.downloadUpdate(),
  install: () => {
    // Asked for already: no "Close the app?" in the way.
    confirmQuit();
    autoUpdater.quitAndInstall(true, true);
  },
};

/** Downloads that never end or end at once, and a restart that only logs. */
function createSampleUpdater(isReady: boolean): BackgroundUpdater {
  return {
    check: () => Promise.resolve({ kind: 'up-to-date' }),
    download: () => (isReady ? Promise.resolve() : new Promise(() => undefined)),
    install: () => Logger.info('held update badge: restart confirmed'),
  };
}

/** Sends every status change to the app window, once there is one. */
export function createBackgroundUpdates(getWindow: () => BrowserWindow | null): BackgroundUpdates {
  const devMode = readUpdateBadgeDevMode();
  const updater = devMode ? createSampleUpdater(devMode === 'ready') : electronUpdater;
  const updates = new BackgroundUpdates(updater, (status) => {
    const window = getWindow();
    if (!window || window.isDestroyed()) return;

    sendEvent(window.webContents, 'app:update-status-changed', status);
  });
  autoUpdater.on('download-progress', ({ percent }) => updates.showProgress(percent));

  if (devMode) {
    Logger.info(`update badge held by ${UPDATE_BADGE_DEV_VARIABLE}:`, devMode);
    void updates.download(SAMPLE_VERSION);
    updates.showProgress(SAMPLE_PERCENT);
  }

  return updates;
}
