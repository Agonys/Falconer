import type { DevToolsClient } from '@main/game/attachDevTools';
import { Logger } from '@main/logging/Logger';

/** Where a page's download goes in the library (`things/…`, `spells/…`); null: not the library's. */
export type LibraryPathOf = (url: string) => string | null;
export type KeepFile = (path: string, bytes: Uint8Array) => void;

/**
 * What the game page downloads anyway, sheets, spell and imbuement icons as it draws, the library keeps:
 * the page's response bodies through the debugger already attached (`attachDevTools`). Read
 * only, after the page has its copy; the page can't tell.
 */
export function collectPageFiles(
  devTools: DevToolsClient,
  name: string,
  libraryPathOf: LibraryPathOf,
  keep: KeepFile,
): void {
  const wanted = new Map<string, string>();

  devTools.listen((method, params) => {
    const requestId = typeof params.requestId === 'string' ? params.requestId : null;
    if (!requestId) return;

    if (method === 'Network.responseReceived') {
      const response = params.response as { url?: unknown; status?: unknown } | undefined;
      const path = typeof response?.url === 'string' ? libraryPathOf(response.url) : null;
      if (path && response?.status === 200) wanted.set(requestId, path);
      return;
    }

    if (method === 'Network.loadingFailed') {
      wanted.delete(requestId);
      return;
    }

    if (method !== 'Network.loadingFinished') return;

    const path = wanted.get(requestId);
    if (!path) return;

    wanted.delete(requestId);
    devTools
      .send('Network.getResponseBody', { requestId })
      .then((result) => {
        const { body, base64Encoded } = result as { body: string; base64Encoded: boolean };
        keep(path, new Uint8Array(Buffer.from(body, base64Encoded ? 'base64' : 'utf8')));
      })
      .catch((error: unknown) => Logger.debug(`${name}: ${path} not kept from the page`, error));
  });
}
