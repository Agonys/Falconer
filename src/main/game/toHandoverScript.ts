/** Where the game's `/game` looks, on loading, for a ticket to enter with. */
const HANDOVER_KEY = 'tibia-web.admission-handover';

/**
 * The script that sends a page of the site into the game with a ticket already asked for, as the
 * site's own Play does when it reloads into `/game`. `admission` is the ticket's answer, as is;
 * the game takes it only within 60 s. It answers false, doing nothing, on a page already there.
 *
 * Written as the page unloads: written before, the old page could read it first, and remove it.
 * The script holds the ticket: it must never be logged.
 */
export function toHandoverScript(admission: unknown): string {
  return `(() => {
    if (location.pathname.startsWith('/game')) return false;

    const admission = ${JSON.stringify(admission)};
    addEventListener(
      'pagehide',
      () => sessionStorage.setItem(
        ${JSON.stringify(HANDOVER_KEY)},
        JSON.stringify({ admission, at: Date.now() }),
      ),
      { once: true },
    );
    location.assign('/game');

    return true;
  })()`;
}
