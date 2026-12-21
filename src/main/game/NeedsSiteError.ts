/**
 * What minimal mode can't do alone: the site wants its own page for this step (its Turnstile
 * check, or no `x-device-fp` seen from the page yet). The slot then shows the site's page, where
 * the player goes on by hand.
 */
export class NeedsSiteError extends Error {
  constructor(why: string) {
    super(why);
    this.name = 'NeedsSiteError';
  }
}
