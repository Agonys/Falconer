import type { Logger } from '@main/logging/logger';
import type { SiteAccount } from '@shared/views/GameViewAccount';
import type { DevToolsClient } from './attachDevTools';
import { readLastPlayedName } from './readLastPlayedName';

const CHARACTER_LIST_PATH = '/api/characters';
/** Routes the site shows only to nobody signed in: a signed-in account is sent on to its list. */
const SIGNED_OUT_PATHS = new Set(['/', '/login']);

function isOnSite(url: string, paths: (pathname: string) => boolean): boolean {
  try {
    const { origin, pathname } = new URL(url);

    return origin === 'https://huntera.com.br' && paths(pathname);
  } catch {
    // Not a URL: not the site.
    return false;
  }
}

export function isCharacterListUrl(url: string): boolean {
  return isOnSite(url, (pathname) => pathname === CHARACTER_LIST_PATH);
}

export function isSignedOutUrl(url: string): boolean {
  return isOnSite(url, (pathname) => SIGNED_OUT_PATHS.has(pathname));
}

export interface AccountPage {
  devTools: DevToolsClient;
  /** In-page route changes, as the site's router makes them. */
  onRouteChange(listener: (url: string) => void): void;
}

/**
 * Who the slot's account is, from what the site's page does by itself: its own request for the
 * character list (read through DevTools, nothing sent), and its router going to the login page.
 */
export function followAccount(
  page: AccountPage,
  name: string,
  logger: Logger,
  onAccount: (account: SiteAccount | null) => void,
): void {
  const listRequests = new Set<string>();
  let lastSent: string | undefined;
  const send = (account: SiteAccount | null): void => {
    const message = JSON.stringify(account);
    if (message === lastSent) return;

    lastSent = message;
    logger.info(
      account
        ? `${name}: account's last character ${account.lastPlayedName}`
        : `${name}: signed out`,
    );
    onAccount(account);
  };

  const readList = async (requestId: string): Promise<void> => {
    const result = (await page.devTools.send('Network.getResponseBody', { requestId })) as {
      body: string;
      base64Encoded: boolean;
    };
    const body = result.base64Encoded
      ? Buffer.from(result.body, 'base64').toString('utf8')
      : result.body;
    send({ lastPlayedName: readLastPlayedName(body) });
  };

  page.devTools.listen((method, params) => {
    const requestId = typeof params.requestId === 'string' ? params.requestId : null;
    if (!requestId) return;

    if (method === 'Network.requestWillBeSent') {
      const request = Object(params.request) as { url?: unknown; method?: unknown };
      const isList =
        request.method === 'GET' &&
        typeof request.url === 'string' &&
        isCharacterListUrl(request.url);
      if (isList) listRequests.add(requestId);
    } else if (method === 'Network.responseReceived' && listRequests.has(requestId)) {
      const { status } = Object(params.response) as { status?: unknown };
      if (status !== 200) listRequests.delete(requestId);
    } else if (method === 'Network.loadingFinished' && listRequests.delete(requestId)) {
      readList(requestId).catch((error: unknown) => {
        logger.warn(`${name}: the character list could not be read`, error);
      });
    } else if (method === 'Network.loadingFailed') {
      listRequests.delete(requestId);
    }
  });

  page.onRouteChange((url) => {
    if (isSignedOutUrl(url)) send(null);
  });
}
