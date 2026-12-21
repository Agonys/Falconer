/** What a slot's page says about its account, read from the site's own requests and routes. */
export interface SiteAccount {
  /** The account's most recently played character, first in the site's character list. */
  lastPlayedName: string | null;
  /** The account's characters in the site's order (most recently played first). */
  characterNames: string[];
}

export interface GameViewAccount {
  slotId: string;
  /** null: the page is on the site's login or front page, so nobody is signed in. */
  account: SiteAccount | null;
}
