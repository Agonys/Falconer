import { MessageRecorder } from '@main/game/MessageRecorder';
import { app } from 'electron';
import { getLogsFolder } from './getLogsFolder';
import { Logger } from './Logger';
import { logAppFailures } from './logAppFailures';
import { logPageFailures } from './logPageFailures';
import { logPageMessages } from './logPageMessages';

/** Call it after the single-instance check: opening clears the previous session's log. */
export function startLogging(): void {
  const logsFolder = getLogsFolder();
  Logger.open(logsFolder);
  MessageRecorder.setFolder(logsFolder);

  Logger.info('session started', {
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

  app.on('will-quit', () => Logger.close());
}
