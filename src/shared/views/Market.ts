// The window's copy of the core's market: core and shared import nothing from each other.

import type { ItemRequirement, ItemStats } from './Cyclopedia';
import type { ItemValues } from './ItemValues';

export type MarketAction =
  | { type: 'open-shop' }
  | { type: 'open-valuables' }
  | { type: 'open-auction' }
  /** null: Huntera Coins. */
  | { type: 'browse'; itemId: number | null }
  | { type: 'my-offers' }
  | { type: 'history' };

export interface MarketItem {
  itemId: number;
  category: number;
  stats: ItemStats;
}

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

export interface MarketOffer {
  id: string;
  kind: 'sell' | 'buy';
  itemId: number | null;
  /** 0: none. */
  tier: number;
  amount: number;
  piecePrice: number;
  endsAt: number;
  isMine: boolean;
  who: string;
}

export interface MarketBook {
  itemId: number | null;
  sellOffers: MarketOffer[];
  buyOffers: MarketOffer[];
}

export interface MarketHistoryEntry {
  itemId: number | null;
  tier: number;
  amount: number;
  piecePrice: number;
  state: string;
  at: number;
}

export interface MarketResult {
  /** Counts the answers, so the same words said again are a new one. */
  seq: number;
  /** `create`, `accept` or `cancel`. */
  action: string;
  isDone: boolean;
  message: string;
}

export interface TraderOffer {
  itemId: number;
  /** What the player pays; null: not sold to them. */
  buyPrice: number | null;
  /** What the player gets; null: not bought from them. */
  sellPrice: number | null;
  /** null: gold. */
  currency: { itemId: number; name: string } | null;
  extraCosts: { itemId: number; name: string; count: number }[];
  stats: ItemStats;
}

export interface MarketView {
  /** null until the auction house was opened. */
  summary: MarketSummary | null;
  /** The last item browsed. */
  book: MarketBook | null;
  ownOffers: MarketOffer[] | null;
  history: MarketHistoryEntry[] | null;
  /** null until said. */
  coins: number | null;
  gold: number | null;
  /** null until said. */
  isPremium: boolean | null;
  /** The last answer to a listing or a trade. */
  result: MarketResult | null;
}

export interface MarketCatalogView {
  items: MarketItem[];
  requirements: Record<number, ItemRequirement>;
  values: ItemValues;
}

export interface TradersView {
  /** The NPC shop's list; null until opened. */
  shopOffers: TraderOffer[] | null;
  valuables: { offers: TraderOffer[]; wallet: Record<number, number> } | null;
  gold: number | null;
  /** By item id: how many in the backpack may be sold. */
  sellable: Record<number, number>;
  /** The market's creature products, as far as said. */
  creatureProductIds: number[];
}

/** A buy or a sale with one of the two traders: only the player's confirmation makes one. */
export interface TraderTrade {
  type: 'shop-buy' | 'shop-sell' | 'valuables-buy';
  itemId: number;
  amount: number;
}

/** Offers taken at one go: only the player's "Confirm buy" or "Confirm sell" makes one. */
export interface OfferTake {
  /** The worst priced offer taken from. */
  offerId: string;
  /** Over all offers together. */
  amount: number;
}

/** A new offer of the auction house: only the player's "Create offer" makes one. */
export interface OfferDraft {
  /** A sell offer or a buy order. */
  kind: 'sell' | 'buy';
  /** null: Huntera Coins. */
  itemId: number | null;
  /** 0: none. */
  tier: number;
  amount: number;
  piecePrice: number;
  isAnonymous: boolean;
}
