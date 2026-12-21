import { Logger } from '@main/logging/Logger';
import type { SiteAccount } from '@shared/views/GameViewAccount';
import type { DevToolsClient } from './attachDevTools';
import { describeFailedAuthCheck } from './describeFailedAuthCheck';
import { type ListedCharacter, readCharacterNames, readCharacters } from './readCharacterNames';

const CHARACTER_LIST_PATH = '/api/characters';
/** The site's sign-in check: any failure of it puts the page on its login form. */
const AUTH_CHECK_PATH = '/api/auth/me';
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

export function isAuthCheckUrl(url: string): boolean {
  return isOnSite(url, (pathname) => pathname === AUTH_CHECK_PATH);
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
  onAccount: (account: SiteAccount | null) => void,
  onCharacters: (characters: ListedCharacter[]) => void = () => undefined,
): void {
  const listRequests = new Set<string>();
  let lastSent: string | undefined;
  const send = (account: SiteAccount | null): void => {
    const message = JSON.stringify(account);
    if (message === lastSent) return;

    lastSent = message;
    Logger.info(
      account
        ? `${name}: account's last character ${account.lastPlayedName}`
        : `${name}: signed out`,
    );
    onAccount(account);
  };

  /** Sign-in checks the page sent, until they finish or fail. */
  const authRequests = new Set<string>();
  /** Failed sign-in checks waiting for their answer's body: status and `retry-after`. */
  const failedChecks = new Map<string, { status: number; retryAfter: string | null }>();

  const readBody = async (requestId: string): Promise<string> => {
    const result = (await page.devTools.send('Network.getResponseBody', { requestId })) as {
      body: string;
      base64Encoded: boolean;
    };

    return result.base64Encoded ? Buffer.from(result.body, 'base64').toString('utf8') : result.body;
  };

  const readList = async (requestId: string): Promise<void> => {
    const body = await readBody(requestId);
    onCharacters(readCharacters(body));
    const characterNames = readCharacterNames(body);
    send({ lastPlayedName: characterNames[0] ?? null, characterNames });
  };

  /** The page will show its login form though its cookie may still be good: say why. */
  const reportFailedCheck = async (requestId: string, body?: string): Promise<void> => {
    const check = failedChecks.get(requestId);
    failedChecks.delete(requestId);
    if (!check) return;

    const text = body ?? (await readBody(requestId).catch(() => null));
    Logger.warn(
      `${name}: the site's sign-in check failed, its page shows the login form:`,
      describeFailedAuthCheck(check.status, check.retryAfter, text),
    );
  };

  page.devTools.listen((method, params) => {
    const requestId = typeof params.requestId === 'string' ? params.requestId : null;
    if (!requestId) return;

    if (method === 'Network.requestWillBeSent') {
      const request = Object(params.request) as { url?: unknown; method?: unknown };
      const url = typeof request.url === 'string' ? request.url : '';
      if (request.method === 'GET' && isCharacterListUrl(url)) listRequests.add(requestId);
      if (isAuthCheckUrl(url)) authRequests.add(requestId);
    } else if (method === 'Network.responseReceived') {
      const response = Object(params.response) as {
        url?: unknown;
        status?: unknown;
        headers?: Record<string, unknown>;
      };
      const status = typeof response.status === 'number' ? response.status : 0;
      if (listRequests.has(requestId) && status !== 200) listRequests.delete(requestId);

      const url = typeof response.url === 'string' ? response.url : '';
      if (isAuthCheckUrl(url) && status !== 200) {
        const retryAfter = Object.entries(response.headers ?? {}).find(
          ([header]) => header.toLowerCase() === 'retry-after',
        )?.[1];
        failedChecks.set(requestId, {
          status,
          retryAfter: typeof retryAfter === 'string' ? retryAfter : null,
        });
      }
    } else if (method === 'Network.loadingFinished') {
      if (listRequests.delete(requestId)) {
        readList(requestId).catch((error: unknown) => {
          Logger.warn(`${name}: the character list could not be read`, error);
        });
      }
      authRequests.delete(requestId);
      void reportFailedCheck(requestId);
    } else if (method === 'Network.loadingFailed') {
      listRequests.delete(requestId);
      const { errorText } = params as { errorText?: unknown };
      if (failedChecks.has(requestId)) void reportFailedCheck(requestId, '');
      else if (authRequests.has(requestId)) {
        Logger.warn(
          `${name}: the site's sign-in check got no answer, its page shows the login form:`,
          typeof errorText === 'string' ? errorText : 'unknown error',
        );
      }
      authRequests.delete(requestId);
    }
  });

  page.onRouteChange((url) => {
    if (isSignedOutUrl(url)) send(null);
  });
}
