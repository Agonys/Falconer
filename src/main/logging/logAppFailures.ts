import { app } from 'electron';
import { logger } from './logger';

/** What goes wrong outside any page: uncaught errors in main, and Chromium's helper processes. */
export function logAppFailures(): void {
  // Only watches: Electron still shows its own error dialog.
  process.on('uncaughtExceptionMonitor', (error, origin) =>
    logger.crash(`uncaught exception (${origin})`, error),
  );

  process.on('unhandledRejection', (reason) => {
    logger.error('unhandled promise rejection', reason);
    console.error('unhandled promise rejection', reason);
  });

  app.on('child-process-gone', (_event, { type, reason, exitCode, name }) => {
    if (reason === 'clean-exit') return;

    logger.crash(`${name ?? type} process is gone`, { reason, exitCode });
  });
}
