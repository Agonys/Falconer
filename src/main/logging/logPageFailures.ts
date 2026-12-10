import type { WebContents } from 'electron';
import { logger } from './logger';
import { getPageName } from './pageNames';

/** Chromium's code for a navigation replaced by another one: not a failure. */
const NAVIGATION_ABORTED = -3;

/** What goes wrong in a page: its process dies or hangs, its preload throws, it fails to load. */
export function logPageFailures(contents: WebContents): void {
  contents.on('render-process-gone', (_event, { reason, exitCode }) => {
    if (reason === 'clean-exit') return;

    logger.crash(`${getPageName(contents)}: the page's process is gone`, { reason, exitCode });
  });

  contents.on('unresponsive', () => logger.warn(`${getPageName(contents)} does not respond`));
  contents.on('responsive', () => logger.info(`${getPageName(contents)} responds again`));

  contents.on('preload-error', (_event, file, error) => {
    logger.error(`${getPageName(contents)}: preload ${file} failed`, error);
  });

  contents.on('did-fail-load', (_event, code, description, url, isMainFrame) => {
    if (code === NAVIGATION_ABORTED) return;

    logger.error(`${getPageName(contents)}: ${url} failed to load`, {
      code,
      description,
      isMainFrame,
    });
  });
}
