import { join } from 'node:path';
import { app } from 'electron';
import { LOGS_FOLDER_NAME } from './logLimits';

/**
 * logs/ in the project folder during development. In the data folder for a packaged app, which
 * can't write to its own folder, and for test copies (`--user-data-dir`), so a test never clears
 * the real log.
 */
export function getLogsFolder(): string {
  const isTestCopy = app.commandLine.hasSwitch('user-data-dir');
  const parent = app.isPackaged || isTestCopy ? app.getPath('userData') : app.getAppPath();

  return join(parent, LOGS_FOLDER_NAME);
}
