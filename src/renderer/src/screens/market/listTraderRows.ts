import type { TraderOffer } from '@shared/views/Market';
import type { TradeSide } from '@shared/workspace/MarketSpots';

/** The game's filter of both traders' lists, in its order. */
export const TRADER_CATEGORIES = [
  { key: 'potion', name: 'Potions' },
  { key: 'weapon', name: 'Weapon' },
  { key: 'shield', name: 'Shield' },
  { key: 'helmet', name: 'Helmet' },
  { key: 'armor', name: 'Armor' },
  { key: 'legs', name: 'Legs' },
  { key: 'boots', name: 'Boots' },
  { key: 'amulet', name: 'Amulet' },
  { key: 'ring', name: 'Ring' },
  { key: 'ammo', name: 'Ammo & trinkets' },
  { key: 'creature', name: 'Creature Products' },
];

export interface TraderRow {
  offer: TraderOffer;
  price: number;
  /** How many the character could sell; 0 when buying. */
  count: number;
}

export interface TraderQuery {
  search: string;
  /** Empty: all. */
  category: string;
}

function isInCategory(offer: TraderOffer, key: string, creatureIds: Set<number>): boolean {
  if (key === 'potion') return offer.stats.name.endsWith(' potion');
  if (key === 'creature') return creatureIds.has(offer.itemId);

  return offer.stats.slot === key;
}

/** Where an item stands among the categories; after them all when in none. */
function categoryRank(offer: TraderOffer, creatureIds: Set<number>): number {
  const rank = TRADER_CATEGORIES.findIndex(({ key }) => isInCategory(offer, key, creatureIds));

  return rank < 0 ? TRADER_CATEGORIES.length : rank;
}

/** What one side of a trader lists, before the player's search and category. */
export function listTradable(
  offers: TraderOffer[],
  side: TradeSide,
  sellable: Record<number, number>,
): TraderRow[] {
  return offers.flatMap((offer) => {
    const price = side === 'buy' ? offer.buyPrice : offer.sellPrice;
    const count = side === 'buy' ? 0 : (sellable[offer.itemId] ?? 0);
    if (price === null || (side === 'sell' && count === 0)) return [];

    return [{ offer, price, count }];
  });
}

/** The categories the rows have something in. */
export function listTraderCategories(
  rows: TraderRow[],
  creatureProductIds: number[],
): typeof TRADER_CATEGORIES {
  const creatureIds = new Set(creatureProductIds);

  return TRADER_CATEGORIES.filter(({ key }) =>
    rows.some(({ offer }) => isInCategory(offer, key, creatureIds)),
  );
}

export function filterTraderRows(
  rows: TraderRow[],
  creatureProductIds: number[],
  { search, category }: TraderQuery,
): TraderRow[] {
  const creatureIds = new Set(creatureProductIds);
  const needle = search.trim().toLocaleLowerCase();

  return rows.filter(
    ({ offer }) =>
      offer.stats.name.toLocaleLowerCase().includes(needle) &&
      (!category || isInCategory(offer, category, creatureIds)),
  );
}

/** The city shop's order: by category, then by price. */
export function sortByCategory(rows: TraderRow[], creatureProductIds: number[]): TraderRow[] {
  const creatureIds = new Set(creatureProductIds);

  return rows.toSorted(
    (a, b) =>
      categoryRank(a.offer, creatureIds) - categoryRank(b.offer, creatureIds) || a.price - b.price,
  );
}
