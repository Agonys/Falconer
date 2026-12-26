import type { SiteAccess } from '@main/game/createSiteAccess';

/** The slots' ways to the site, for a click that asks it something. */
export interface SlotSiteAccess {
  /** The slot's page as it is now. */
  openSite(slotId: string): SiteAccess | undefined;
  /** The slot's page as last asked for a ticket, open or closed since. */
  lastSite(slotId: string): SiteAccess | undefined;
}
