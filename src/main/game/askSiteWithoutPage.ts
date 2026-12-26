import type { Session } from 'electron';
import type { SiteResponse } from './createSiteAccess';

/** A call that hangs gives way to the slot's page (`own/SiteTickets`). */
const ANSWER_TIMEOUT_MS = 10_000;

/** A call to the site's API: `url` in full, `headers` as the slot's page would send them. */
export interface SiteCall {
  method: 'GET' | 'POST';
  url: string;
  headers: Record<string, string>;
  body?: unknown;
}

/**
 * A call to the site's API from main, for a slot whose page is closed: through the slot's own
 * partition, so with its cookie and Chromium's network stack.
 */
export async function askSiteWithoutPage(
  session: Session,
  { method, url, headers, body }: SiteCall,
): Promise<SiteResponse> {
  const response = await session.fetch(url, {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    credentials: 'include',
    cache: 'no-store',
    signal: AbortSignal.timeout(ANSWER_TIMEOUT_MS),
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  try {
    return { status: response.status, body: JSON.parse(text) };
  } catch {
    // Not JSON (an error page, or nothing): the status says enough.
    return { status: response.status, body: null };
  }
}
