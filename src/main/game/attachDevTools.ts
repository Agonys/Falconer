import type { Logger } from '@main/logging/logger';
import type { WebContents } from 'electron';
import type { DevToolsPage } from './PageTap';

const PROTOCOL_VERSION = '1.3';

type DevToolsListener = (method: string, params: Record<string, unknown>) => void;

/** A page's DevTools protocol for several readers: one attach, every listener, and commands. */
export interface DevToolsClient extends DevToolsPage {
  send(method: string, params?: Record<string, unknown>): Promise<unknown>;
}

/**
 * The page's network events through Electron's debugger, the same DevTools protocol a DevTools
 * window uses. The page can't see it. Attached on the first `listen`.
 */
export function attachDevTools(page: WebContents, name: string, logger: Logger): DevToolsClient {
  const listeners: DevToolsListener[] = [];
  let isAttached = false;

  const attach = (): void => {
    const { debugger: devTools } = page;
    try {
      devTools.attach(PROTOCOL_VERSION);
    } catch (error) {
      logger.error(`${name}: the debugger could not attach, the game can't be read`, error);
      return;
    }

    devTools.on('message', (_event, method, params) => {
      for (const listener of listeners) listener(method, params ?? {});
    });
    devTools.on('detach', (_event, reason) => {
      logger.warn(`${name}: the debugger detached (${reason}), the game can't be read`);
    });
    devTools.sendCommand('Network.enable').catch((error: unknown) => {
      logger.error(`${name}: the page's network events could not be turned on`, error);
    });
  };

  return {
    listen(onEvent) {
      listeners.push(onEvent);
      if (isAttached) return;

      isAttached = true;
      attach();
    },
    send: (method, params) => page.debugger.sendCommand(method, params),
  };
}
