import { WINDOW_LOG_PREFIX } from '@shared/logging/windowLogPrefix';
import type { WebContents } from 'electron';
import { logger } from './logger';
import { getPageName } from './pageNames';

/**
 * A page's console, read from main: the window's own messages at every level (they start with
 * WINDOW_LOG_PREFIX), and only the warnings and errors of anything else. Uncaught errors in a
 * page are console errors too, so they land here with their place in the code.
 */
export function logPageMessages(contents: WebContents): void {
  contents.on('console-message', ({ level, message, sourceId, lineNumber, frame }) => {
    if (frame !== contents.mainFrame) return;

    const isProblem = level === 'warning' || level === 'error';
    const isOurs = message.startsWith(WINDOW_LOG_PREFIX);
    if (!isOurs && !isProblem) return;

    const text = isOurs ? message.slice(WINDOW_LOG_PREFIX.length).trimStart() : message;
    const place = !isOurs && sourceId ? ` (${sourceId}:${lineNumber})` : '';
    logger.page(isProblem ? level : 'info', getPageName(contents), text + place);
  });
}
