import type { Character } from './character';

/**
 * One of the four accounts, each with its own storage partition (`persist:slot-N`) that never
 * changes, as in Multiview. A slot with no character in game shows the site's page: its login
 * form, or its character list. Switching accounts is done on the site's own page (log out
 * there), never by Falconer.
 */
export interface Slot {
  id: string;
  character: Character | null;
  /** The site's page showed the character list, and hasn't gone back to its login since. */
  isLoggedIn: boolean;
  /** The last character played on this account, shown while it's logged in. */
  rememberedName: string | null;
  /** The account's characters while it's logged in, most recently played first. */
  characterNames: string[];
}
