import type { Logger } from '@main/logging/logger';
import type { Session } from 'electron';

/** The site's login cookie (docs/sessions-and-modes.md). */
const LOGIN_COOKIE = 'tw_session';

const watched = new WeakSet<Session>();

/**
 * Chromium writes cookie changes to disk in batches, about every 30 s, and the rest at a clean
 * quit. A sign-in followed by a crash or a killed process would be lost: the next start shows
 * the login form again. So a change to the login cookie is written at once. Only that cookie's
 * name is looked at, never its value.
 */
export function keepSignInSaved(session: Session, name: string, logger: Logger): void {
  if (watched.has(session)) return;

  watched.add(session);
  session.cookies.on('changed', (_event, cookie, cause) => {
    if (cookie.name !== LOGIN_COOKIE) return;

    session.cookies
      .flushStore()
      .then(() => logger.info(`${name}: login cookie ${cause}, saved to disk`))
      .catch((error: unknown) =>
        logger.warn(`${name}: the login cookie could not be saved`, error),
      );
  });
}
