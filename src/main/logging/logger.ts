import { formatLogDetails } from '@shared/logging/formatLogDetails';
import { LogFile, type LogLevel } from './LogFile';
import { removeUrlParameters } from './removeUrlParameters';

const APP_SOURCE = 'app';

let logFile: LogFile | null = null;

function write(level: LogLevel, source: string, details: unknown[]): void {
  const message = removeUrlParameters(formatLogDetails(details));
  logFile?.write(level, source, message);

  // In development (`pnpm dev`) the terminal shows the log too.
  if (process.env.ELECTRON_RENDERER_URL) console.log(`[${level}] [${source}] ${message}`);
}

/** The session log, logs/recent.log. Nothing is written before `open`. */
export const logger = {
  open(folder: string): void {
    logFile = new LogFile(folder);
    logFile.open();
  },

  close: (): void => logFile?.close(),

  info: (...details: unknown[]): void => write('info', APP_SOURCE, details),
  warn: (...details: unknown[]): void => write('warning', APP_SOURCE, details),
  error: (...details: unknown[]): void => write('error', APP_SOURCE, details),

  /** An error that leaves the app in an unknown state: the log is kept as a crash log. */
  crash(...details: unknown[]): void {
    logFile?.markCrashed();
    write('error', APP_SOURCE, details);
  },

  /** A message from a page (the window, later the game views), under the page's name. */
  page: (level: LogLevel, source: string, message: string): void => write(level, source, [message]),
};

export type Logger = Pick<typeof logger, 'info' | 'warn' | 'error'>;
