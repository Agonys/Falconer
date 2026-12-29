import type { AuctionSort, ShownItems } from '@renderer/stores/marketPages.svelte';
import type { ItemRequirement } from '@shared/views/Cyclopedia';
import type { MarketItem, MarketSummary } from '@shared/views/Market';
import type { TradeSide } from '@shared/workspace/MarketSpots';
import { findMaxTier } from './findMaxTier';
import { nameMarketCategory } from './marketCategories';

/** As the game lists at once: the rest is reached by searching or picking a category. */
export const MAX_LISTED_ITEMS = 300;

export interface AuctionQuery {
  search: string;
  category: number | null;
  shownItems: ShownItems;
  /** The starred item ids; null: Huntera Coins. */
  favorites: (number | null)[];
  offerSide: TradeSide | null;
  sort: AuctionSort;
}

export interface AuctionRow {
  item: MarketItem;
  tier: number;
  /** The level wearing it takes; 0: none. */
  level: number;
  owned: number;
  /** A tier nobody trades and the character has none of: dimmed. */
  isIdle: boolean;
  /** Its category, said above the first row of it while every category is listed. */
  group?: string;
}

export interface AuctionRows {
  rows: AuctionRow[];
  /** Items that matched but aren't listed. */
  moreCount: number;
}

/**
 * The auction house's list: an item once per tier of it the filter lets through. A search looks
 * in every category, as in the game.
 */
export function listAuctionRows(
  items: MarketItem[],
  summary: MarketSummary,
  requirements: Record<number, ItemRequirement>,
  { search, category, shownItems, favorites, offerSide, sort }: AuctionQuery,
): AuctionRows {
  const sellKeys = new Set(summary.sellOfferKeys);
  const buyKeys = new Set(summary.buyOfferKeys);
  const ownedOf = (itemId: number, tier: number): number =>
    (tier === 0 ? summary.ownedCounts[itemId] : summary.ownedTiers[`${itemId}:${tier}`]) ?? 0;
  const levelOf = (itemId: number): number => requirements[itemId]?.level ?? 0;
  const offerKeys = offerSide === 'sell' ? sellKeys : buyKeys;
  const tiersOf = ({ itemId, stats }: MarketItem): number[] =>
    Array.from({ length: findMaxTier(stats) + 1 }, (_, tier) => tier).filter(
      (tier) =>
        (shownItems !== 'owned' || ownedOf(itemId, tier) > 0) &&
        (offerSide === null || offerKeys.has(`${itemId}:${tier}`)),
    );

  const needle = search.trim().toLocaleLowerCase();
  const matching = items.filter((item) => {
    if (shownItems === 'favorites' && !favorites.includes(item.itemId)) return false;
    if (needle) return item.stats.name.toLocaleLowerCase().includes(needle);

    return category === null || item.category === category;
  });
  const shown = matching.filter((item) => tiersOf(item).length > 0);
  const isGrouped = category === null || needle !== '';
  const groupOf = (item: MarketItem): string =>
    isGrouped ? nameMarketCategory(item.category) : '';
  const sorted = shown.toSorted(
    (a, b) =>
      groupOf(a).localeCompare(groupOf(b)) ||
      (sort === 'level' ? levelOf(a.itemId) - levelOf(b.itemId) : 0),
  );

  let lastGroup = '';
  const rows = sorted.slice(0, MAX_LISTED_ITEMS).flatMap((item) => {
    const group = groupOf(item);

    return tiersOf(item).map((tier): AuctionRow => {
      const key = `${item.itemId}:${tier}`;
      const owned = ownedOf(item.itemId, tier);
      const isNewGroup = group !== lastGroup;
      lastGroup = group;

      return {
        item,
        tier,
        level: levelOf(item.itemId),
        owned,
        isIdle: tier > 0 && owned === 0 && !sellKeys.has(key) && !buyKeys.has(key),
        ...(isNewGroup && { group }),
      };
    });
  });

  return { rows, moreCount: Math.max(0, sorted.length - MAX_LISTED_ITEMS) };
}
