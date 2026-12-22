import {
  findDropIndex,
  listSortOrder,
  moveCategory,
} from '@renderer/screens/character/depot/listSortOrder';
import { describe, expect, it } from 'vitest';

describe('depot sort order', () => {
  it('starts with the saved order, without what it does not know', () => {
    expect(listSortOrder(['ring', 'gone', 'potion']).slice(0, 3)).toEqual([
      'ring',
      'potion',
      'weapon',
    ]);
    expect(listSortOrder([])).toHaveLength(11);
  });

  it('moves a category, no further than the ends', () => {
    const order = ['a', 'b', 'c'];
    expect(moveCategory(order, 'c', 0)).toEqual(['c', 'a', 'b']);
    expect(moveCategory(order, 'a', 5)).toEqual(['b', 'c', 'a']);
    expect(moveCategory(order, 'b', -1)).toEqual(['b', 'a', 'c']);
    expect(moveCategory(order, 'x', 1)).toEqual(order);
  });

  it('drops a row after those whose middle is above the pointer', () => {
    expect(findDropIndex([10, 30, 50], 5)).toBe(0);
    expect(findDropIndex([10, 30, 50], 31)).toBe(2);
    expect(findDropIndex([10, 30, 50], 90)).toBe(3);
  });
});
