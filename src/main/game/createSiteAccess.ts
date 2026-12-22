import type { FetchBytes } from '@core/map/readFloorChanges';
import type { FetchText } from '@core/protocol/extractProtocol';
import { Logger } from '@main/logging/Logger';
import type { WebContents } from 'electron';
import { askSiteWithoutPage } from './askSiteWithoutPage';
import { NeedsSiteError } from './NeedsSiteError';
import type { ListedCharacter } from './readCharacterNames';
import { toHandoverScript } from './toHandoverScript';

const SITE_URL = 'https://huntera.com.br';
const FINGERPRINT_HEADER = 'x-device-fp';
/** A page opened again (minimal mode closes it) loads and calls the API within a few seconds. */
const READY_TIMEOUT_MS = 20_000;
const READY_CHECK_MS = 250;
/** How long the page has to open its game socket after being sent to `/game`. */
const ENTER_TIMEOUT_MS = 20_000;

function isGameUrl(url: string): boolean {
  try {
    const { origin, pathname } = new URL(url);

    return origin === SITE_URL && (pathname === '/game' || pathname.startsWith('/game/'));
  } catch {
    // Not a URL: not the game.
    return false;
  }
}

export interface SiteResponse {
  status: number;
  /** The JSON answer; null when there was none. */
  body: unknown;
}

export type CallApi = (
  method: 'GET' | 'POST',
  path: string,
  body?: unknown,
) => Promise<SiteResponse>;

/** A slot's way to the site, through its own game view's page and partition. */
export interface SiteAccess {
  /**
   * A call to the site's API made by the page itself, as its own calls are: its cookie, its
   * origin, and the `x-device-fp` it last sent. Waits for a page that is still loading (up to
   * 20 s); fails if no page of the site is loaded or it hasn't called the API by then.
   */
  callApi: CallApi;
  /**
   * The same call made by main once the page is closed: the partition's own cookie, and the
   * `x-device-fp` the page last sent. Fails if it never sent one.
   */
  callApiWithoutPage: CallApi;
  /** The site's files (the game client's scripts), never the HTTP cache. */
  fetchText: FetchText;
  /** The same, for binary files (the game's appearances). */
  fetchBytes: FetchBytes;
  /**
   * The account's characters as the page's own list answer said (kept by `rememberCharacters`):
   * their ids save a call of ours. Empty until the page has loaded the list.
   */
  knownCharacters(): ListedCharacter[];
  rememberCharacters(characters: ListedCharacter[]): void;
  /** What the page's own requests say they are. */
  userAgent(): string;
  /**
   * The page is on its way into the game: on `/game`, its socket not in the game yet. A ticket of
   * ours now would race the page's own (it asks for one too, and retries on its own).
   */
  isEnteringGame(): boolean;
  /**
   * Cancels the page's entry: loads the site's character list in its place, so the page's own
   * connection is gone (and can't come back) before ours asks for a ticket. The character stays
   * in the world.
   */
  leaveGame(): Promise<void>;
  /**
   * Sends the page into the game with a ticket asked for here (`toHandoverScript`), so it enters
   * without a click in it. Waits up to 20 s for its game socket; false when none opened.
   */
  enterGame(admission: unknown): Promise<boolean>;
}

/**
 * Remembers the `x-device-fp` the page sends with every API call. The site's code builds it in
 * the page from this machine's screen, GPU and settings; we send the same value back, never a
 * made-up one (docs/sessions-and-modes.md, "Asking for a ticket ourselves").
 */
export function createSiteAccess(
  page: WebContents,
  name: string,
  isPageInGame: () => boolean,
): SiteAccess {
  let fingerprint: string | null = null;
  let characters: ListedCharacter[] = [];
  // Kept: the site is still asked once minimal mode has closed the page.
  const { session } = page;
  const userAgent = page.getUserAgent();
  page.session.webRequest.onBeforeSendHeaders(
    { urls: [`${SITE_URL}/api/*`] },
    ({ requestHeaders }, callback) => {
      const key = Object.keys(requestHeaders).find(
        (header) => header.toLowerCase() === FINGERPRINT_HEADER,
      );
      const value = key ? requestHeaders[key] : undefined;
      if (value && value !== fingerprint) {
        if (!fingerprint) Logger.info(`${name}: device fingerprint seen (${value.length} chars)`);
        fingerprint = value;
      }
      callback({});
    },
  );

  return {
    callApi: async (method, path, body) => {
      const isReady = (): boolean =>
        !page.isDestroyed() && page.getURL().startsWith(SITE_URL) && fingerprint !== null;
      const deadline = Date.now() + READY_TIMEOUT_MS;
      while (!isReady() && !page.isDestroyed() && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, READY_CHECK_MS));
      }
      if (page.isDestroyed()) throw new Error('the page was closed');
      if (!page.getURL().startsWith(SITE_URL))
        throw new NeedsSiteError('no page of the site is loaded');
      if (!fingerprint) throw new NeedsSiteError("the page hasn't called the site's API yet");

      const init = {
        method,
        credentials: 'include',
        headers: { 'content-type': 'application/json', [FINGERPRINT_HEADER]: fingerprint },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      };
      const script = `(async () => {
        const response = await fetch(${JSON.stringify(path)}, ${JSON.stringify(init)});
        let body = null;
        try { body = await response.json(); } catch {}
        return { status: response.status, body };
      })()`;

      return (await page.executeJavaScript(script)) as SiteResponse;
    },
    callApiWithoutPage: async (method, path, body) => {
      if (!fingerprint) throw new NeedsSiteError("the page hadn't called the site's API");

      return askSiteWithoutPage(session, {
        method,
        url: `${SITE_URL}${path}`,
        headers: {
          [FINGERPRINT_HEADER]: fingerprint,
          origin: SITE_URL,
          'user-agent': userAgent,
        },
        body,
      });
    },
    fetchText: async (path) => {
      const response = await session.fetch(`${SITE_URL}/${path}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`${path || 'the page'}: HTTP ${response.status}`);

      return response.text();
    },
    fetchBytes: async (path) => {
      const response = await session.fetch(`${SITE_URL}/${path}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);

      return new Uint8Array(await response.arrayBuffer());
    },
    userAgent: () => userAgent,
    knownCharacters: () => characters,
    rememberCharacters: (listed) => {
      characters = listed;
    },
    isEnteringGame: () => !page.isDestroyed() && isGameUrl(page.getURL()) && !isPageInGame(),
    leaveGame: async () => {
      if (page.isDestroyed()) throw new Error('the page was closed');

      Logger.info(`${name}: the page was entering the game, loading the character list instead`);
      // Aborted by the site's own redirect, or unloaded early: either way the game page is gone.
      await page.loadURL(`${SITE_URL}/characters`).catch(() => undefined);
    },
    enterGame: async (admission) => {
      if (page.isDestroyed()) throw new Error('the page was closed');

      const isSent = await page.executeJavaScript(toHandoverScript(admission));
      if (!isSent) return false;

      const deadline = Date.now() + ENTER_TIMEOUT_MS;
      while (!isPageInGame() && !page.isDestroyed() && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, READY_CHECK_MS));
      }

      return isPageInGame();
    },
  };
}
