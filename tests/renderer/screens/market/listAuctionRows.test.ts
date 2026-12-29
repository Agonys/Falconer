import { listAuctionRows } from '@renderer/screens/market/listAuctionRows';
import type { ItemStats } from '@shared/views/Cyclopedia';
import type { MarketItem, MarketSummary } from '@shared/views/Market';
import { describe, expect, test } from 'vitest';

function item(itemId: number, name: string, stats: Partial<ItemStats> = {}): MarketItem {
  const base = { name, classification: 0, attack: 0, elementalDamage: 0, armor: 0, defense: 0 };

  return { itemId, category: itemId, stats: { ...base, ...stats } as ItemStats };
}

const HAMMER = item(1, 'abyss hammer', { slot: 'weapon', classification: 2 });
const ACORN = item(2, 'acorn');

const SUMMARY: MarketSummary = {
  ownedCounts: { 2: 4 },
  ownedTiers: {},
  sellOfferKeys: ['1:1'],
  buyOfferKeys: [],
  myOfferCount: 0,
  offerLimit: 20,
  feePercent: 2,
  feeMinimum: 20,
};

const QUERY = {
  search: '',
  category: null,
  shownItems: 'all',
  favorites: [] as (number | null)[],
  offerSide: null,
  sort: 'name',
} as const;

function list(query: Partial<Parameters<typeof listAuctionRows>[3]> = {}) {
  return listAuctionRows([HAMMER, ACORN], SUMMARY, {}, { ...QUERY, ...query }).rows.map(
    ({ item: { stats }, tier, isIdle }) => `${stats.name} ${tier}${isIdle ? ' idle' : ''}`,
  );
}

describe('listAuctionRows', () => {
  test('says each category once while all are listed, and none within one', () => {
    const groupsOf = (category: number | null) =>
      listAuctionRows([HAMMER, ACORN], SUMMARY, {}, { ...QUERY, category }).rows.flatMap(
        ({ group }) => group ?? [],
      );

    expect(groupsOf(null)).toEqual(['Amulets', 'Armors']);
    expect(groupsOf(1)).toEqual([]);
  });

  test('lists an item once per tier, dimming those nobody trades', () => {
    expect(list()).toEqual([
      'acorn 0',
      'abyss hammer 0',
      'abyss hammer 1',
      'abyss hammer 2 idle',
      'abyss hammer 3 idle',
    ]);
  });

  test('keeps only what the filter lets through', () => {
    expect(list({ offerSide: 'sell' })).toEqual(['abyss hammer 1']);
    expect(list({ shownItems: 'owned' })).toEqual(['acorn 0']);
    expect(list({ shownItems: 'owned', offerSide: 'sell' })).toEqual([]);
  });

  test('keeps every tier of the favorites, within the search', () => {
    const favorites = [null, 2];

    expect(list({ shownItems: 'favorites', favorites })).toEqual(['acorn 0']);
    expect(list({ shownItems: 'favorites', favorites, search: 'hammer' })).toEqual([]);
  });

  test('searches every category', () => {
    expect(list({ search: 'ACO', category: 1 })).toEqual(['acorn 0']);
  });
});
