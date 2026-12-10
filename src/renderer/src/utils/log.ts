import { formatLogDetails } from '@shared/logging/formatLogDetails';
import { WINDOW_LOG_PREFIX } from '@shared/logging/windowLogPrefix';

function write(print: (message: string) => void, details: unknown[]): void {
  print(`${WINDOW_LOG_PREFIX} ${formatLogDetails(details)}`);
}

/**
 * The window's log. It goes through the console, which main reads into logs/recent.log under
 * [window]; nothing new is exposed to the page. Details are turned into text here, since the
 * console would pass an object on as `[object Object]`.
 */
export const log = {
  info: (...details: unknown[]): void => write(console.info, details),
  warn: (...details: unknown[]): void => write(console.warn, details),
  error: (...details: unknown[]): void => write(console.error, details),
};
