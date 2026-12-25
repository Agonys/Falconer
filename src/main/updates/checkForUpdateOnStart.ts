import { createUpdateWindowHandlers } from '@main/ipc/handlers/createUpdateWindowHandlers';
import { registerInvokeHandlers } from '@main/ipc/registerInvokeHandlers';
import { sendEvent } from '@main/ipc/sendEvent';
import { Logger } from '@main/logging/Logger';
import { confirmQuit } from '@main/views/askBeforeClosing';
import type { UpdateWindowState } from '@shared/updates/UpdateWindowState';
import { app, type BrowserWindow } from 'electron';
import { autoUpdater } from 'electron-updater';
import type { BackgroundUpdates } from './BackgroundUpdates';
import { checkForUpdate, type UpdateCheckOutcome } from './checkForUpdate';
import { configureUpdater } from './configureUpdater';
import { createUpdateWindow } from './createUpdateWindow';
import { readUpdateWindowDevMode, UPDATE_WINDOW_DEV_VARIABLE } from './readUpdateWindowDevMode';
import { UpdateOffer } from './UpdateOffer';

/** A slow network shouldn't keep the app from opening. See docs/updates.md */
const UPDATE_CHECK_TIMEOUT_MS = 3000;

/** While the app runs. See docs/updates.md */
const UPDATE_CHECK_INTERVAL_MS = 15 * 60 * 1000;

const CHECKING: UpdateWindowState = { kind: 'checking' };

function logOutcome(outcome: UpdateCheckOutcome): void {
  switch (outcome.kind) {
    case 'up-to-date':
      Logger.info('update check: up to date');
      return;
    case 'available':
      Logger.info('update check: found', outcome.version);
      return;
    case 'inactive':
      Logger.info('update check: the updater is turned off');
      return;
    case 'failed': {
      // The updater has logged the whole error just before: its first line is enough here.
      const { error } = outcome;
      const reason = error instanceof Error ? error.message.split('\n')[0] : error;
      Logger.warn('update check failed: opening the app anyway:', reason);
      return;
    }
    case 'timed-out':
      Logger.warn(`update check took over ${UPDATE_CHECK_TIMEOUT_MS} ms: opening the app anyway`);
      return;
  }
}

function sendState(updateWindow: BrowserWindow, state: UpdateWindowState): void {
  if (updateWindow.isDestroyed()) return;

  sendEvent(updateWindow.webContents, 'update:state-changed', state);
}

/** Keeps the update window open in one state, with buttons that only log. */
function holdUpdateWindow(updateWindow: BrowserWindow, state: UpdateWindowState): void {
  registerInvokeHandlers(
    updateWindow.webContents,
    createUpdateWindowHandlers({
      getState: () => state,
      later: () => Logger.info('held update window: Later pressed'),
      install: () => Logger.info('held update window: Update & restart pressed'),
    }),
  );
  Logger.info(`update window held open by ${UPDATE_WINDOW_DEV_VARIABLE}: closing it quits`, state);
}

/**
 * Shows the update window while it checks for a newer release. Nothing new: it opens the main
 * window by itself. A newer version: it downloads it and offers "Update & restart" or "Later".
 * Once the app is open, `updates` checks every 15 minutes and keeps a download "Later" left going.
 * From source it runs only when asked (`UPDATE_WINDOW_DEV_VARIABLE`).
 */
export async function checkForUpdateOnStart(
  updates: BackgroundUpdates,
  openMainWindow: () => void,
): Promise<void> {
  const devMode = readUpdateWindowDevMode();
  if (!app.isPackaged && !devMode) {
    Logger.info(
      `update check skipped: running from source (${UPDATE_WINDOW_DEV_VARIABLE}=check runs it)`,
    );
    openMainWindow();
    return;
  }

  const updateWindow = createUpdateWindow();
  if (devMode?.kind === 'hold') {
    holdUpdateWindow(updateWindow, devMode.state);
    return;
  }

  const openApp = (): void => {
    if (updateWindow.isDestroyed()) {
      Logger.info('update window was closed by the player: not opening the app');
      return;
    }

    // The main window first: closing the only window would quit the app.
    openMainWindow();
    updateWindow.close();
    Logger.info('update window closed');
    updates.checkEvery(UPDATE_CHECK_INTERVAL_MS);
  };

  let offer: UpdateOffer | null = null;
  registerInvokeHandlers(
    updateWindow.webContents,
    createUpdateWindowHandlers({
      getState: () => offer?.currentState ?? CHECKING,
      later: () => (offer ? offer.later() : openApp()),
      install: () => offer?.install(),
    }),
  );

  configureUpdater(devMode?.kind === 'check');
  Logger.info('update check started', {
    version: app.getVersion(),
    timeoutMs: UPDATE_CHECK_TIMEOUT_MS,
  });
  const outcome = await checkForUpdate(
    () => autoUpdater.checkForUpdates(),
    UPDATE_CHECK_TIMEOUT_MS,
  );
  logOutcome(outcome);
  if (outcome.kind !== 'available') {
    openApp();
    return;
  }

  const startedOffer = new UpdateOffer(
    outcome.version,
    {
      // The download belongs to `updates`, so it outlives the update window after "Later".
      download: () => updates.download(outcome.version),
      install: () => {
        // Asked for already: no "Close the app?" in the way.
        confirmQuit();
        autoUpdater.quitAndInstall(true, true);
      },
    },
    { showState: (state) => sendState(updateWindow, state), openApp },
  );
  autoUpdater.on('download-progress', ({ percent }) => startedOffer.showProgress(percent));
  offer = startedOffer;
  startedOffer.start();
}
