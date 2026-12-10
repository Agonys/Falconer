import { app } from 'electron';
import { getLogsFolder } from './getLogsFolder';
import { logAppFailures } from './logAppFailures';
import { logger } from './logger';
import { logPageFailures } from './logPageFailures';
import { logPageMessages } from './logPageMessages';

/** Call it after the single-instance check: opening clears the previous session's log. */
export function startLogging(): void {
  const logsFolder = getLogsFolder();
  logger.open(logsFolder);

  logger.info('session started', {
    app: app.getVersion(),
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    platform: `${process.platform} ${process.arch}`,
    isPackaged: app.isPackaged,
    dataFolder: app.getPath('userData'),
    logsFolder,
  });

  logAppFailures();

  app.on('web-contents-created', (_event, contents) => {
    logPageMessages(contents);
    logPageFailures(contents);
  });

  app.on('will-quit', () => logger.close());
}
