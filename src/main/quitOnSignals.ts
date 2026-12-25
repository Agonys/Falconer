import { Logger } from '@main/logging/Logger';
import { confirmQuit } from '@main/views/askBeforeClosing';
import { app } from 'electron';

/** Ctrl+C, `kill` and the system's logout or shutdown, a closed terminal. */
const QUIT_SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'] as const;

/**
 * A signal ends the app without "Close the app?": nobody may be there to answer, and the system
 * kills what doesn't leave. What waits to be written is written first. Call it once Electron is
 * ready: before, Chromium's own handlers would replace these.
 */
export function quitOnSignals(writeWhatWaits: () => Promise<void>): void {
  let isQuitting = false;

  const quit = (signal: NodeJS.Signals): void => {
    // A terminal can send the same one twice: to the whole group, then passed on by `electron .`.
    if (isQuitting) return;

    isQuitting = true;
    Logger.info(`${signal} received: quitting without asking`);
    Logger.expectProcessesToDie();
    confirmQuit();
    writeWhatWaits()
      .catch((error: unknown) => Logger.error('not all was written before quitting', error))
      .finally(() => app.quit());
  };

  for (const signal of QUIT_SIGNALS) process.on(signal, quit);
}
