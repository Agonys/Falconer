import type { Logger } from '@main/logging/logger';
import type { WebContents } from 'electron';
import type { DevToolsPage } from './PageTap';

const PROTOCOL_VERSION = '1.3';

/**
 * The page's network events through Electron's debugger, the same DevTools protocol a DevTools
 * window uses. The page can't see it.
 */
export function attachDevTools(page: WebContents, name: string, logger: Logger): DevToolsPage {
  return {
    listen(onEvent) {
      const { debugger: devTools } = page;
      try {
        devTools.attach(PROTOCOL_VERSION);
      } catch (error) {
        logger.error(`${name}: the debugger could not attach, the game can't be read`, error);
        return;
      }

      devTools.on('message', (_event, method, params) => onEvent(method, params ?? {}));
      devTools.on('detach', (_event, reason) => {
        logger.warn(`${name}: the debugger detached (${reason}), the game can't be read`);
      });
      devTools.sendCommand('Network.enable').catch((error: unknown) => {
        logger.error(`${name}: the page's network events could not be turned on`, error);
      });
    },
  };
}
