import type { Character } from './character';

/**
 * One of the four accounts, each with its own storage partition (`persist:slot-N`) that never
 * changes, as in Multiview. A slot with no character in game waits for the player to ask for
 * the site's page, so nothing loads until it's needed. Switching accounts is done on the site's
 * own page (log out there), never by Falconer.
 */
export interface Slot {
  id: string;
  character: Character | null;
  /** The partition has the site's login cookie (`tw_session`): only whether it exists. */
  isLoggedIn: boolean;
  /** The last character played on this account, shown while it's logged in. */
  rememberedName: string | null;
  /** The site's page is loaded in this slot. */
  isSitePageOpen: boolean;
}
