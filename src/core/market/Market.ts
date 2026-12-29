import type { ItemStats } from '@core/session/SessionState';

/** One item the market trades (`market-items`). */
export interface MarketItem {
  itemId: number;
  /** The game's category number (`24`: creature products). */
  category: number;
  stats: ItemStats;
}

/** What the auction house says of the character and of where offers are (`market-enter`). */
export interface MarketSummary {
  /** By item id: how many the character owns untiered. */
  ownedCounts: Record<number, number>;
  /** By `itemId:tier`. */
  ownedTiers: Record<string, number>;
  /** `itemId:tier` of every item someone sells, and buys. */
  sellOfferKeys: string[];
  buyOfferKeys: string[];
  myOfferCount: number;
  offerLimit: number;
  /** What listing costs: this share of the total, at least `feeMinimum` gold. */
  feePercent: number;
  feeMinimum: number;
}

export type MarketOfferKind = 'sell' | 'buy';

export interface MarketOffer {
  id: string;
  kind: MarketOfferKind;
  /** null: Huntera Coins. */
  itemId: number | null;
  /** The forge's tier; 0: none. */
  tier: number;
  amount: number;
  piecePrice: number;
  /** ms since 1970. */
  endsAt: number;
  isMine: boolean;
  who: string;
}

/** Every offer for one item, as the server ordered them (`market-browse-result`). */
export interface MarketBook {
  /** null: Huntera Coins. */
  itemId: number | null;
  sellOffers: MarketOffer[];
  buyOffers: MarketOffer[];
}

export interface MarketHistoryEntry {
  itemId: number | null;
  tier: number;
  amount: number;
  piecePrice: number;
  /** `bought`, `sold`… as the game says it. */
  state: string;
  /** ms since 1970. */
  at: number;
}

export interface ItemCost {
  itemId: number;
  name: string;
  count: number;
}

/** One row of a trader's list (`shop-offers`, `valuables-offers`). */
export interface TraderOffer {
  itemId: number;
  /** What the player pays; null: not sold to them. */
  buyPrice: number | null;
  /** What the player gets; null: not bought from them. */
  sellPrice: number | null;
  /** null: gold. */
  currency: { itemId: number; name: string } | null;
  extraCosts: ItemCost[];
  stats: ItemStats;
}

export interface ValuablesShop {
  offers: TraderOffer[];
  /** By currency item id: how many the character has. */
  wallet: Record<number, number>;
}

/** The server's answer to a listing or a trade of the auction house (`market-result`). */
export interface MarketResult {
  /** Counts the answers, so the same words said again are a new one. */
  seq: number;
  /** `create`, `accept` or `cancel`. */
  action: string;
  isDone: boolean;
  message: string;
}

/** What the traders and the auction house told; each null until asked. */
export interface MarketState {
  items: MarketItem[] | null;
  summary: MarketSummary | null;
  /** The last item browsed. */
  book: MarketBook | null;
  ownOffers: MarketOffer[] | null;
  history: MarketHistoryEntry[] | null;
  /** Huntera Coins owned (`coins`). */
  coins: number | null;
  shopOffers: TraderOffer[] | null;
  valuables: ValuablesShop | null;
  result: MarketResult | null;
}

export function createMarketState(): MarketState {
  return {
    items: null,
    summary: null,
    book: null,
    ownOffers: null,
    history: null,
    coins: null,
    shopOffers: null,
    valuables: null,
    result: null,
  };
}
