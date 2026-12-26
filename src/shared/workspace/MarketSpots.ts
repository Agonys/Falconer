export type MarketTab = 'traders' | 'auction';
export type ListingTab = 'offers' | 'mine' | 'history';
export type TradeSide = 'buy' | 'sell';

export interface AuctionSelection {
  /** null: Huntera Coins. */
  itemId: number | null;
  tier: number;
}

/** Where a character's Market screen stands, kept between starts. */
export interface MarketSpot {
  tab: MarketTab;
  listingTab: ListingTab;
  /** The "NPC & Valuables" tab: what the trader sells, or buys. */
  side: TradeSide;
  selected: AuctionSelection | null;
}

/** By character id. */
export type MarketSpots = Record<string, MarketSpot>;

export const DEFAULT_MARKET_SPOT: MarketSpot = {
  tab: 'auction',
  listingTab: 'offers',
  side: 'buy',
  selected: null,
};

function isSelection(value: unknown): value is AuctionSelection {
  const { itemId, tier } = Object(value) as Record<string, unknown>;

  return (itemId === null || Number.isInteger(itemId)) && Number.isInteger(tier);
}

function isMarketSpot(value: unknown): value is MarketSpot {
  const { tab, listingTab, side, selected } = Object(value) as Record<string, unknown>;

  return (
    (tab === 'traders' || tab === 'auction') &&
    (listingTab === 'offers' || listingTab === 'mine' || listingTab === 'history') &&
    (side === 'buy' || side === 'sell') &&
    (selected === null || isSelection(selected))
  );
}

export function isMarketSpots(value: unknown): value is MarketSpots {
  return typeof value === 'object' && value !== null && Object.values(value).every(isMarketSpot);
}

/** The valid ones of anything stored: one bad spot goes alone. */
export function sanitizeMarketSpots(value: unknown): MarketSpots {
  const spots = Object.entries(Object(value) as Record<string, unknown>);

  return Object.fromEntries(
    spots.filter((spot): spot is [string, MarketSpot] => isMarketSpot(spot[1])),
  );
}
