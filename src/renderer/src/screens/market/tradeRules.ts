import type { MarketOffer, MarketSummary } from '@shared/views/Market';

/** The limits the game's page has built in; no message says them. */
export const MAX_PIECE_PRICE = 999_999_999;
const MAX_AMOUNT = 10_000;
const MAX_AMOUNT_WITHOUT_PREMIUM = 10;

type FeeRules = Pick<MarketSummary, 'feePercent' | 'feeMinimum'>;

/** Not said counts as premium, as in the game's page. */
export function findAmountLimit(isPremium: boolean | null): number {
  return isPremium === false ? MAX_AMOUNT_WITHOUT_PREMIUM : MAX_AMOUNT;
}

export function findListingFee(total: number, { feePercent, feeMinimum }: FeeRules): number {
  return Math.max(feeMinimum, Math.round((total * feePercent) / 100));
}

/** How many a buy order may ask for: what the gold escrows, fee included, up to the limit. */
export function findMaxBuyAmount(
  piecePrice: number,
  gold: number | null,
  limit: number,
  fees: FeeRules,
): number {
  if (piecePrice <= 0) return 0;
  if (gold === null) return limit;

  const candidates = [
    Math.floor((gold - fees.feeMinimum) / piecePrice),
    Math.floor(gold / (piecePrice * (1 + fees.feePercent / 100))),
  ];
  const affordable = candidates
    .map((amount) => Math.min(amount, limit))
    .filter((amount) => amount * piecePrice + findListingFee(amount * piecePrice, fees) <= gold);

  return Math.max(0, ...affordable);
}

/** The offers of one side the player can take, the best priced first: as the server serves them. */
export function listTakeable(offers: MarketOffer[]): MarketOffer[] {
  const others = offers.filter((offer) => !offer.isMine);
  const bestFirst = others[0]?.kind === 'buy' ? -1 : 1;

  return others.sort((a, b) => bestFirst * (a.piecePrice - b.piecePrice));
}

function sumAmounts(offers: MarketOffer[]): number {
  return offers.reduce((total, offer) => total + offer.amount, 0);
}

export interface Fill {
  offer: MarketOffer;
  amount: number;
}

/** What taking `amount` takes from which offers; empty: they don't hold that many. */
export function planFill(takeable: MarketOffer[], amount: number): Fill[] {
  if (!Number.isSafeInteger(amount) || amount < 1) return [];

  const fills: Fill[] = [];
  let left = amount;
  for (const offer of takeable) {
    const taken = Math.min(left, offer.amount);
    fills.push({ offer, amount: taken });
    left -= taken;
    if (left === 0) return fills;
  }

  return [];
}

/**
 * The most the character can take at one go: what it has to sell, or what its gold pays for at the
 * worst price reached, which the game reserves for every piece. null: not said, so no limit.
 */
export function findMaxTaken(
  takeable: MarketOffer[],
  gold: number | null,
  owned: number | null,
): number {
  const volume = Math.min(sumAmounts(takeable), MAX_AMOUNT);
  if (takeable[0]?.kind === 'buy') return Math.max(0, Math.min(volume, owned ?? volume));
  if (gold === null) return volume;

  let most = 0;
  let held = 0;
  for (const offer of takeable) {
    const reached = Math.min(held + offer.amount, Math.floor(gold / offer.piecePrice));
    if (reached > held) most = reached;
    held += offer.amount;
    if (reached < held) break;
  }

  return Math.min(most, MAX_AMOUNT);
}

/** What a click on an offer's row fills in: it and every better one, as far as possible. */
export function findAmountThrough(
  takeable: MarketOffer[],
  offerId: string,
  maxTaken: number,
): number {
  const end = takeable.findIndex((offer) => offer.id === offerId) + 1;

  return Math.max(1, Math.min(sumAmounts(takeable.slice(0, end)), maxTaken));
}

/**
 * The price of another's offer that a new one at `piecePrice` would cross: the game doesn't list
 * it, as that offer is to be taken instead. null: none.
 */
export function findCrossedPrice(
  side: MarketOffer['kind'],
  piecePrice: number,
  buyOffers: MarketOffer[],
  sellOffers: MarketOffer[],
): number | null {
  const others = (side === 'sell' ? buyOffers : sellOffers).filter((offer) => !offer.isMine);
  if (others.length === 0) return null;

  const prices = others.map((offer) => offer.piecePrice);
  const best = side === 'sell' ? Math.max(...prices) : Math.min(...prices);
  const isCrossed = side === 'sell' ? piecePrice <= best : piecePrice >= best;

  return isCrossed ? best : null;
}

/** A new offer the game would list: whole numbers within the limits, crossing no one's. */
export function isOfferAllowed(offer: {
  amount: number;
  piecePrice: number;
  /** The most of it: what is owned or affordable, up to the limit; null: not known yet. */
  maxAmount: number | null;
  crossedPrice: number | null;
  isFull: boolean;
  isShortOfGold: boolean;
}): boolean {
  const { amount, piecePrice, maxAmount, crossedPrice, isFull, isShortOfGold } = offer;
  const isWhole = (value: number): boolean => Number.isSafeInteger(value) && value > 0;
  if (!isWhole(amount) || !isWhole(piecePrice) || piecePrice > MAX_PIECE_PRICE) return false;
  if (maxAmount === null || amount > maxAmount) return false;

  return crossedPrice === null && !isFull && !isShortOfGold;
}
