import type { TopBarItemId } from '@shared/settings/topBarItems';

export const NPC_SHOP_BUTTON_ID = 'falconer-nav-npc';
export const AUCTION_BUTTON_ID = 'falconer-nav-auction';

/** Where each Top bar item is in the game's page (the NPC Shop and Auction buttons are ours). */
export const TOP_BAR_SELECTORS: Record<TopBarItemId, string> = {
  logo: 'header > .header-brand',
  premiumCurrency: '.header-purse > .header-coin-group',
  store: '#nav-store',
  npcShop: `#${NPC_SHOP_BUTTON_ID}`,
  auction: `#${AUCTION_BUTTON_ID}`,
  discord: '#nav-ticket',
  twitch: '#nav-twitch',
  pictureInPicture: '#nav-pip',
  referral: '#nav-referral',
  ranking: '#nav-highscores',
  playersOnline: '.header-online .players-online',
};
