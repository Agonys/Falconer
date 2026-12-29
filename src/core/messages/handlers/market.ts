import type {
  ItemCost,
  MarketHistoryEntry,
  MarketItem,
  MarketOffer,
  MarketState,
  TraderOffer,
} from '@core/market/Market';
import { defineHandler } from '@core/messages/defineHandler';
import { toItemStats } from '@core/messages/toItemStats';
import type { SessionState } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function tell(state: SessionState, change: Partial<MarketState>): void {
  state.market = { ...state.market, ...change };
}

/** Every entry read, or null: a list of which one can't be read is a changed shape. */
function readList<Entry>(
  value: unknown,
  read: (entry: Record<string, unknown>) => Entry | null,
): Entry[] | null {
  if (!Array.isArray(value)) return null;

  const entries = value.map((entry) => (isRecord(entry) ? read(entry) : null));

  return entries.every((entry) => entry !== null) ? (entries as Entry[]) : null;
}

/** Counts by item id or `itemId:tier`; null when one isn't a number. */
function readCounts(value: unknown): Record<string, number> | null {
  if (!isRecord(value) || !Object.values(value).every(isFiniteNumber)) return null;

  return value as Record<string, number>;
}

function readTier(tier: unknown): number {
  return isFiniteNumber(tier) ? tier : 0;
}

function readItemId(itemId: unknown): number | null | undefined {
  return itemId === null || isFiniteNumber(itemId) ? itemId : undefined;
}

function readOffer(offer: Record<string, unknown>): MarketOffer | null {
  const { id, kind, amount, piecePrice, endsAt, mine, who, tier } = offer;
  const itemId = readItemId(offer.itemId);
  if (!isString(id) || (kind !== 'sell' && kind !== 'buy') || itemId === undefined) return null;
  if (!isFiniteNumber(amount) || !isFiniteNumber(piecePrice) || !isFiniteNumber(endsAt))
    return null;
  if (typeof mine !== 'boolean' || !isString(who)) return null;

  return { id, kind, itemId, tier: readTier(tier), amount, piecePrice, endsAt, isMine: mine, who };
}

function readHistoryEntry(entry: Record<string, unknown>): MarketHistoryEntry | null {
  const { amount, piecePrice, state, at, tier } = entry;
  const itemId = readItemId(entry.itemId);
  if (itemId === undefined || !isString(state) || !isFiniteNumber(at)) return null;
  if (!isFiniteNumber(amount) || !isFiniteNumber(piecePrice)) return null;

  return { itemId, tier: readTier(tier), amount, piecePrice, state, at };
}

function readMarketItem(item: Record<string, unknown>): MarketItem | null {
  const { itemId, category } = item;
  const stats = toItemStats(item);
  if (!stats || !isFiniteNumber(itemId) || !isFiniteNumber(category)) return null;

  return { itemId, category, stats };
}

function readCurrency(value: unknown): TraderOffer['currency'] | undefined {
  if (value === undefined) return null;
  if (!isRecord(value) || !isFiniteNumber(value.itemId) || !isString(value.name)) return undefined;

  return { itemId: value.itemId, name: value.name };
}

function readCost({ itemId, name, count }: Record<string, unknown>): ItemCost | null {
  if (!isFiniteNumber(itemId) || !isString(name) || !isFiniteNumber(count)) return null;

  return { itemId, name, count };
}

function readPrice(price: unknown): number | null | undefined {
  return price === null || isFiniteNumber(price) ? price : undefined;
}

function readTraderOffer(offer: Record<string, unknown>): TraderOffer | null {
  const { itemId } = offer;
  const stats = toItemStats(offer);
  const buyPrice = readPrice(offer.buyPrice);
  const sellPrice = readPrice(offer.sellPrice);
  const currency = readCurrency(offer.currency);
  const extraCosts = readList(offer.extraCosts ?? [], readCost);
  if (!stats || !isFiniteNumber(itemId) || !extraCosts) return null;
  if (buyPrice === undefined || sellPrice === undefined || currency === undefined) return null;

  return { itemId, buyPrice, sellPrice, currency, extraCosts, stats };
}

/** `market-items`, beside `itemMaterials`' own reading of it: every item the market trades. */
export const marketCatalog = defineHandler('market-items', (message, state) => {
  const items = readList(message.items, readMarketItem);
  if (!items) return false;

  tell(state, { items });
});

export const marketEnter = defineHandler('market-enter', (message, state) => {
  const ownedCounts = readCounts(message.ownedCounts);
  const { sellOfferKeys, buyOfferKeys, myOfferCount, offerLimit, feePercent, feeMinimum } = message;
  if (!ownedCounts || !Array.isArray(sellOfferKeys) || !Array.isArray(buyOfferKeys)) return false;
  if (!sellOfferKeys.every(isString) || !buyOfferKeys.every(isString)) return false;
  if (!isFiniteNumber(myOfferCount) || !isFiniteNumber(offerLimit)) return false;
  if (!isFiniteNumber(feePercent) || !isFiniteNumber(feeMinimum)) return false;

  const ownedTiers = state.market.summary?.ownedTiers ?? {};
  tell(state, {
    summary: {
      ownedCounts,
      ownedTiers,
      sellOfferKeys,
      buyOfferKeys,
      myOfferCount,
      offerLimit,
      feePercent,
      feeMinimum,
    },
  });
});

export const marketOwned = defineHandler('market-owned', (message, state) => {
  const ownedCounts = readCounts(message.ownedCounts);
  const ownedTiers = readCounts(message.ownedTiers);
  if (!ownedCounts || !ownedTiers) return false;

  const { summary } = state.market;
  if (summary) tell(state, { summary: { ...summary, ownedCounts, ownedTiers } });
});

export const marketBrowseResult = defineHandler('market-browse-result', (message, state) => {
  const itemId = readItemId(message.itemId);
  const sellOffers = readList(message.sellOffers, readOffer);
  const buyOffers = readList(message.buyOffers, readOffer);
  if (itemId === undefined || !sellOffers || !buyOffers) return false;

  tell(state, { book: { itemId, sellOffers, buyOffers } });
});

export const marketOwnOffers = defineHandler('market-own-offers', (message, state) => {
  const ownOffers = readList(message.offers, readOffer);
  if (!ownOffers) return false;

  tell(state, { ownOffers });
});

export const marketHistory = defineHandler('market-history', (message, state) => {
  const history = readList(message.entries, readHistoryEntry);
  if (!history) return false;

  tell(state, { history });
});

export const marketResult = defineHandler('market-result', (message, state) => {
  const { action, ok, message: text } = message;
  if (!isString(action) || typeof ok !== 'boolean' || !isString(text)) return false;

  const seq = (state.market.result?.seq ?? 0) + 1;
  tell(state, { result: { seq, action, isDone: ok, message: text } });
});

export const coins = defineHandler('coins', (message, state) => {
  if (!isFiniteNumber(message.balance)) return false;

  tell(state, { coins: message.balance });
});

export const shopOffers = defineHandler('shop-offers', (message, state) => {
  const offers = readList(message.offers, readTraderOffer);
  if (!offers) return false;

  tell(state, { shopOffers: offers });
});

export const valuablesOffers = defineHandler('valuables-offers', (message, state) => {
  const offers = readList(message.offers, readTraderOffer);
  const wallet = readList(message.wallet, ({ itemId, count }) =>
    isFiniteNumber(itemId) && isFiniteNumber(count) ? ([itemId, count] as const) : null,
  );
  if (!offers || !wallet) return false;

  tell(state, { valuables: { offers, wallet: Object.fromEntries(wallet) } });
});
