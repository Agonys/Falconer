import type { FetchBytes } from '@core/map/readFloorChanges';
import type { FetchText } from '@core/protocol/extractProtocol';
import { Logger } from '@main/logging/Logger';
import type { WebContents } from 'electron';

const SITE_URL = 'https://huntera.com.br';
const FINGERPRINT_HEADER = 'x-device-fp';
/** A page opened again (minimal mode closes it) loads and calls the API within a few seconds. */
const READY_TIMEOUT_MS = 20_000;
const READY_CHECK_MS = 250;

export interface SiteResponse {
  status: number;
  /** The JSON answer; null when there was none. */
  body: unknown;
}

/** A slot's way to the site, through its own game view's page and partition. */
export interface SiteAccess {
  /**
   * A call to the site's API made by the page itself, as its own calls are: its cookie, its
   * origin, and the `x-device-fp` it last sent. Waits for a page that is still loading (up to
   * 20 s); fails if no page of the site is loaded or it hasn't called the API by then.
   */
  callApi(method: 'GET' | 'POST', path: string, body?: unknown): Promise<SiteResponse>;
  /** The site's files (the game client's scripts), never the HTTP cache. */
  fetchText: FetchText;
  /** The same, for binary files (the game's appearances). */
  fetchBytes: FetchBytes;
  /** What the page's own requests say they are. */
  userAgent(): string;
}

/**
 * Remembers the `x-device-fp` the page sends with every API call. The site's code builds it in
 * the page from this machine's screen, GPU and settings; we send the same value back, never a
 * made-up one (docs/sessions-and-modes.md, "Asking for a ticket ourselves").
 */
export function createSiteAccess(page: WebContents, name: string): SiteAccess {
  let fingerprint: string | null = null;
  // Kept: the files are still fetched once minimal mode has closed the page.
  const { session } = page;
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
      if (!page.getURL().startsWith(SITE_URL)) throw new Error('no page of the site is loaded');
      if (!fingerprint) throw new Error("the page hasn't called the site's API yet");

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
    userAgent: () => page.getUserAgent(),
  };
}
