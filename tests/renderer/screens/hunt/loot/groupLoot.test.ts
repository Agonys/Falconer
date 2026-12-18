import { groupLoot } from '@renderer/screens/hunt/loot/groupLoot';
import { describe, expect, it } from 'vitest';

describe('groupLoot', () => {
  it('groups by rarity, common first, without empty groups', () => {
    const groups = groupLoot([
      { itemId: 1, name: 'gem', rarity: 'rare' },
      { itemId: 2, name: 'coin', rarity: 'common' },
      { itemId: 3, name: 'cheese', rarity: 'common' },
      { itemId: 2, name: 'coin', rarity: 'common' },
    ]);

    expect(groups.map(({ rarity, items }) => [rarity, items.map(({ name }) => name)])).toEqual([
      ['common', ['coin', 'cheese', 'coin']],
      ['rare', ['gem']],
    ]);
  });
});
