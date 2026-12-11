import { formatLogDetails } from '@shared/logging/formatLogDetails';
import { WINDOW_LOG_PREFIX } from '@shared/logging/windowLogPrefix';

export type PageLog = Record<'info' | 'warn' | 'error', (...details: unknown[]) => void>;

function write(print: (message: string) => void, details: unknown[]): void {
  print(`${WINDOW_LOG_PREFIX} tweaks: ${formatLogDetails(details)}`);
}

/** The tweaks' log: main reads the game view's console into logs/recent.log, as the window's. */
export const log: PageLog = {
  info: (...details) => write(console.info, details),
  warn: (...details) => write(console.warn, details),
  error: (...details) => write(console.error, details),
};
