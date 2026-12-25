import { app } from 'electron';
import { Logger } from './Logger';

/** What goes wrong outside any page: uncaught errors in main, and Chromium's helper processes. */
export function logAppFailures(): void {
  // Only watches: Electron still shows its own error dialog.
  process.on('uncaughtExceptionMonitor', (error, origin) =>
    Logger.crash(`uncaught exception (${origin})`, error),
  );

  process.on('unhandledRejection', (reason) => {
    Logger.error('unhandled promise rejection', reason);
    console.error('unhandled promise rejection', reason);
  });

  app.on('child-process-gone', (_event, { type, reason, exitCode, name }) => {
    if (reason === 'clean-exit') return;

    Logger.processGone(`${name ?? type} process is gone`, { reason, exitCode });
  });
}
