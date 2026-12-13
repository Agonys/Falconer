import { formatLogDetails } from '@shared/logging/formatLogDetails';
import { WINDOW_LOG_PREFIX } from '@shared/logging/windowLogPrefix';

function write(print: (message: string) => void, details: unknown[]): void {
  print(`${WINDOW_LOG_PREFIX} tweaks: ${formatLogDetails(details)}`);
}

/**
 * The tweaks' log: main reads the game view's console into logs/recent.log, as the window's.
 * `debug` lines are kept only when the app runs from source.
 */
export class Logger {
  static debug(...details: unknown[]): void {
    write(console.debug, details);
  }

  static info(...details: unknown[]): void {
    write(console.info, details);
  }

  static warn(...details: unknown[]): void {
    write(console.warn, details);
  }

  static error(...details: unknown[]): void {
    write(console.error, details);
  }
}
