import { Logger } from '@main/logging/Logger';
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
export function attachDevTools(page: WebContents, name: string): DevToolsClient {
  const listeners: DevToolsListener[] = [];
  let isAttached = false;

  const attach = (): void => {
    try {
      page.debugger.attach(PROTOCOL_VERSION);
    } catch (error) {
      Logger.error(`${name}: the debugger could not attach, the game can't be read`, error);
      return;
    }

    page.debugger.sendCommand('Network.enable').catch((error: unknown) => {
      Logger.error(`${name}: the page's network events could not be turned on`, error);
    });
  };
  // Once, whatever the attaches: another attach after a crash keeps the same listeners.
  const start = (): void => {
    const { debugger: devTools } = page;
    devTools.on('message', (_event, method, params) => {
      for (const listener of listeners) listener(method, params ?? {});
    });
    devTools.on('detach', (_event, reason) => {
      Logger.warn(`${name}: the debugger detached (${reason}), the game can't be read`);
    });
    attach();
    // A crashed page loaded again (restartCrashedPage) may have lost it with its process.
    page.on('did-start-loading', () => {
      if (page.isDestroyed() || page.debugger.isAttached()) return;

      Logger.info(`${name}: the debugger attaches again`);
      attach();
    });
  };

  return {
    listen(onEvent) {
      listeners.push(onEvent);
      if (isAttached) return;

      isAttached = true;
      start();
    },
    send: (method, params) => page.debugger.sendCommand(method, params),
  };
}
