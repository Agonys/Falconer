import {
  countByRarity,
  type DropFilters,
  type DropScope,
  listDrops,
  listLatestDrops,
} from '@renderer/screens/insight/drops/dropModel';
import { formatAgo, formatSessionTime } from '@renderer/screens/insight/drops/formatDropTimes';
import { summarizeTotals } from '@renderer/screens/insight/drops/summarizeTotals';
import { type DropCatalogItem, type DropHistory, RECENT_DROPS_MS } from '@shared/views/DropHistory';
import { describe, expect, it } from 'vitest';

function facts(name: string, price: number | null, slot: string | null = null): DropCatalogItem {
  return { name, rarity: null, price, slot };
}

const NOW = 10_000_000;
const HALF_HOUR_MS = 1_800_000;

const history: DropHistory = {
  characters: [
    {
      character: 'Ana',
      huntStartedAt: 20,
      huntCountedMs: HALF_HOUR_MS,
      huntHeardAt: null,
      allTime: [
        { itemId: 7, rarity: 'very-rare', count: 2 },
        { itemId: 8, rarity: 'common', count: 10 },
        { itemId: 3035, rarity: 'common', count: 3 },
        { itemId: 3031, rarity: null, count: 5 },
      ],
      hunt: [
        { itemId: 7, rarity: 'very-rare', count: 1 },
        { itemId: 3031, rarity: null, count: 50 },
      ],
    },
    {
      character: 'Bo',
      huntStartedAt: 30,
      huntCountedMs: HALF_HOUR_MS * 2,
      huntHeardAt: null,
      allTime: [{ itemId: 8, rarity: 'uncommon', count: 1 }],
      hunt: [{ itemId: 8, rarity: 'uncommon', count: 1 }],
    },
  ],
  recent: [
    { itemId: 8, rarity: 'common', count: 1, character: 'Ana', at: NOW - RECENT_DROPS_MS },
    { itemId: 7, rarity: 'very-rare', count: 1, character: 'Ana', at: NOW - 90_000 },
    { itemId: 8, rarity: 'common', count: 2, character: 'Ana', at: NOW - 20_000 },
    { itemId: 8, rarity: 'uncommon', count: 3, character: 'Bo', at: NOW - 6000 },
    { itemId: 3031, rarity: null, count: 40, character: 'Bo', at: NOW - 1000 },
  ],
  items: { 7: facts('gem', 100, 'ring'), 8: facts('bone', 5) },
  creatureProductIds: [8],
  imbuementMaterialIds: [],
};

const all: DropScope = { characters: ['Ana', 'Bo'], period: 'all' };
const session: DropScope = { ...all, period: 'session' };
const none: DropFilters = { category: null, rarity: null, query: '' };

describe('listDrops', () => {
  it('gives a row per item by value, with who got it, and no coins', () => {
    const rows = listDrops(history, all, none);

    expect(
      rows.map(({ name, count, price, value, rarity }) => [name, count, price, value, rarity]),
    ).toEqual([
      ['gem', 2, 100, 200, 'very-rare'],
      ['bone', 11, 5, 55, 'uncommon'],
    ]);
    expect(rows[1]?.owners).toEqual([
      { character: 'Ana', count: 10 },
      { character: 'Bo', count: 1 },
    ]);
  });

  it('narrows by character, session, category, rarity and name', () => {
    const names = (scope: DropScope, filters: Partial<DropFilters> = {}) =>
      listDrops(history, scope, { ...none, ...filters }).map(({ name }) => name);

    expect(names({ ...all, characters: ['Bo'] })).toEqual(['bone']);
    expect(names({ ...session, characters: ['Ana'] })).toEqual(['gem']);
    expect(names(all, { category: 'creature' })).toEqual(['bone']);
    expect(names(all, { category: 'ring' })).toEqual(['gem']);
    expect(names(all, { rarity: 'uncommon' })).toEqual(['bone']);
    expect(names(all, { query: 'GE' })).toEqual(['gem']);
  });

  it('names an item the catalog does not know by its id', () => {
    const rows = listDrops({ ...history, items: {} }, all, { ...none, query: '#7' });

    expect(rows.map(({ name, price }) => [name, price])).toEqual([['Item #7', null]]);
  });

  it('counts each rarity whichever one is chosen', () => {
    expect(countByRarity(history, all, { ...none, rarity: 'common' })).toMatchObject({
      common: 10,
      uncommon: 1,
      'very-rare': 2,
    });
  });
});

describe('listLatestDrops', () => {
  it('gives one row per item of the last minutes, the latest on top', () => {
    const rows = listLatestDrops(history, ['Ana', 'Bo'], none, NOW);

    expect(rows.map(({ name, count, at }) => [name, count, NOW - at])).toEqual([
      ['bone', 5, 6000],
      ['gem', 1, 90_000],
    ]);
    expect(rows[0]?.owners.map(({ character }) => character)).toEqual(['Bo', 'Ana']);
    expect(listLatestDrops(history, ['Ana'], { ...none, query: 'bone' }, NOW)).toHaveLength(1);
    expect(listLatestDrops(history, ['Ana', 'Bo'], none, NOW + RECENT_DROPS_MS)).toEqual([]);
  });
});

describe('summarizeTotals', () => {
  it('adds each character rate over its own time, in a session only', () => {
    expect(summarizeTotals(history, session, 'rare', NOW)).toMatchObject({
      itemValue: 105,
      coins: 50,
      itemCount: 2,
      sessionMs: HALF_HOUR_MS * 2,
      perHour: { itemValue: 205, coins: 100 },
      notable: [
        { rarity: 'very-rare', count: 1 },
        { rarity: 'rare', count: 0 },
      ],
    });
    expect(summarizeTotals(history, all, 'rare', NOW)).toMatchObject({
      coins: 305,
      sessionMs: null,
      perHour: null,
    });
  });
});

describe('times', () => {
  it('writes seconds, then minutes', () => {
    expect([formatAgo(6000), formatAgo(59_999), formatAgo(200_000)]).toEqual([
      '6s',
      '59s',
      '3 min',
    ]);
    expect(formatSessionTime(8_040_000)).toBe('2h 14m');
  });
});
