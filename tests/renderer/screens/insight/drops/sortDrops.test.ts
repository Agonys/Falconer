import type { DropRow } from '@renderer/screens/insight/drops/dropModel';
import {
  DEFAULT_DROP_SORT,
  type DropSort,
  nextDropSort,
  sortDrops,
} from '@renderer/screens/insight/drops/sortDrops';
import { describe, expect, it } from 'vitest';

function row(name: string, count: number, price: number | null): DropRow {
  const value = price === null ? null : price * count;

  return { itemId: count, name, rarity: null, count, price, value, owners: [] };
}

const rows = [row('bone', 30, 5), row('axe', 2, 100), row('cloth', 7, null), row('dust', 1, 150)];
const names = (sort: DropSort) => sortDrops(rows, sort).map(({ name }) => name);

describe('sortDrops', () => {
  it('starts with the highest total, unknown prices last', () => {
    expect(names(DEFAULT_DROP_SORT)).toEqual(['axe', 'bone', 'dust', 'cloth']);
  });

  it('orders by each column both ways', () => {
    expect(names({ column: 'name', isAscending: true })).toEqual(['axe', 'bone', 'cloth', 'dust']);
    expect(names({ column: 'name', isAscending: false })).toEqual(['dust', 'cloth', 'bone', 'axe']);
    expect(names({ column: 'count', isAscending: false })).toEqual([
      'bone',
      'cloth',
      'axe',
      'dust',
    ]);
    expect(names({ column: 'price', isAscending: false })).toEqual([
      'dust',
      'axe',
      'bone',
      'cloth',
    ]);
    expect(names({ column: 'price', isAscending: true })).toEqual(['bone', 'axe', 'dust', 'cloth']);
    expect(names({ column: 'value', isAscending: true })).toEqual(['bone', 'dust', 'axe', 'cloth']);
  });

  it('turns round on a second click, and starts a new column its natural way', () => {
    const byName = nextDropSort(DEFAULT_DROP_SORT, 'name');

    expect(byName).toEqual({ column: 'name', isAscending: true });
    expect(nextDropSort(byName, 'name')).toEqual({ column: 'name', isAscending: false });
    expect(nextDropSort(byName, 'count')).toEqual({ column: 'count', isAscending: false });
  });
});
