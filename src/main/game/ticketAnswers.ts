import type { SiteResponse } from './createSiteAccess';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** The text fields of an answer that say what went wrong. */
function sayings(body: unknown): string {
  if (!isRecord(body)) return '';

  return ['error', 'code', 'message', 'reason']
    .map((key) => body[key])
    .filter((value) => typeof value === 'string')
    .join(' ');
}

/**
 * The site refused a ticket only because the character's last session is still being saved
 * ("Your last session is still being saved, one moment"): the same click can ask again a moment
 * later. Never true for an answer with a ticket.
 */
export function isTicketBusy({ status, body }: SiteResponse): boolean {
  if (status === 200) return false;

  return /saved|saving|busy|one moment/i.test(sayings(body));
}

/**
 * The site wants its own page's check (Turnstile) before it gives a ticket: nothing we can solve
 * from here, so the slot shows the site's page for the player.
 */
export function isSiteCheckAnswer({ status, body }: SiteResponse): boolean {
  if (status === 200) return false;
  if (isRecord(body) && body.challengeRequired) return true;

  return /challenge|turnstile|captcha/i.test(sayings(body));
}

/**
 * No answer from the site at all (`session.fetch`: Chromium's `net::ERR_…`, or the time limit),
 * so the slot's page couldn't load either.
 */
export function isNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  return error.name === 'TimeoutError' || error.message.startsWith('net::ERR_');
}

/**
 * A ticket refused to main's own request that the slot's page may still get: anything but a
 * session still being saved or a rate limit, where the page would only be told the same.
 */
export function canPageDoBetter(answer: SiteResponse): boolean {
  if (isSiteCheckAnswer(answer)) return true;

  return answer.status !== 429 && !isTicketBusy(answer);
}
