import { logger } from '@main/logging/logger';
import { app } from 'electron';
import { autoUpdater } from 'electron-updater';
import { checkForUpdate, type UpdateCheckOutcome } from './checkForUpdate';
import { createUpdateWindow } from './createUpdateWindow';

/** A slow network shouldn't keep the app from opening. See docs/updates.md */
const UPDATE_CHECK_TIMEOUT_MS = 3000;

/**
 * For development only (`FALCONER_UPDATE_WINDOW=check pnpm dev`): `check` runs the real check
 * from source (`dev-app-update.yml`), `hold` keeps the update window open to work on its design.
 */
const DEV_MODE_VARIABLE = 'FALCONER_UPDATE_WINDOW';

type DevMode = 'check' | 'hold';

/** Never in the installed app: a player can't change how it starts. */
function readDevMode(): DevMode | null {
  if (app.isPackaged) return null;

  const value = process.env[DEV_MODE_VARIABLE];
  if (value === 'check' || value === 'hold') return value;
  if (value) logger.warn(`${DEV_MODE_VARIABLE}: unknown value, expected check or hold`, value);

  return null;
}

function configureUpdater(devMode: DevMode | null): void {
  autoUpdater.forceDevUpdateConfig = devMode === 'check';
  autoUpdater.logger = {
    info: (message?: unknown) => logger.info('updater:', message),
    warn: (message?: unknown) => logger.warn('updater:', message),
    error: (message?: unknown) => logger.error('updater:', message),
  };
  // Downloading and installing come with the next steps; for now it only checks.
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
}

function logOutcome(outcome: UpdateCheckOutcome): void {
  switch (outcome.kind) {
    case 'up-to-date':
      logger.info('update check: up to date');
      return;
    case 'available':
      logger.info('update check: found', outcome.version, '(not downloaded yet)');
      return;
    case 'inactive':
      logger.info('update check: the updater is turned off');
      return;
    case 'failed': {
      // The updater has logged the whole error just before: its first line is enough here.
      const { error } = outcome;
      const reason = error instanceof Error ? error.message.split('\n')[0] : error;
      logger.warn('update check failed: opening the app anyway:', reason);
      return;
    }
    case 'timed-out':
      logger.warn(`update check took over ${UPDATE_CHECK_TIMEOUT_MS} ms: opening the app anyway`);
      return;
  }
}

/**
 * Shows the update window while it checks for a newer release, then opens the main window by
 * itself, whatever the answer. From source it runs only when asked (`DEV_MODE_VARIABLE`).
 */
export async function checkForUpdateOnStart(openMainWindow: () => void): Promise<void> {
  const devMode = readDevMode();
  if (!app.isPackaged && !devMode) {
    logger.info(`update check skipped: running from source (${DEV_MODE_VARIABLE}=check runs it)`);
    openMainWindow();
    return;
  }

  const updateWindow = createUpdateWindow();
  if (devMode === 'hold') {
    logger.info(`update window held open by ${DEV_MODE_VARIABLE}=hold: closing it quits`);
    return;
  }

  configureUpdater(devMode);

  logger.info('update check started', {
    version: app.getVersion(),
    timeoutMs: UPDATE_CHECK_TIMEOUT_MS,
  });
  const outcome = await checkForUpdate(
    () => autoUpdater.checkForUpdates(),
    UPDATE_CHECK_TIMEOUT_MS,
  );
  logOutcome(outcome);

  if (updateWindow.isDestroyed()) {
    logger.info('update window was closed during the check: not opening the app');
    return;
  }

  // The main window first: closing the only window would quit the app.
  openMainWindow();
  updateWindow.close();
  logger.info('update window closed');
}
