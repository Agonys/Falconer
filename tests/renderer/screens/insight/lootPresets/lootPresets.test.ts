import { indexDrops } from '@renderer/screens/insight/lootPresets/indexDrops';
import { matchesLootFilter } from '@renderer/screens/insight/lootPresets/matchesLootFilter';
import { orderHunts } from '@renderer/screens/insight/lootPresets/orderHunts';
import { withoutCoins } from '@renderer/screens/insight/lootPresets/withoutCoins';
import type { HuntSummary } from '@shared/views/HuntSummary';
import { describe, expect, it } from 'vitest';

function hunt(id: string, itemIds: number[] = []): HuntSummary {
  return {
    id,
    name: `hunt ${id}`,
    description: '',
    monsters: [],
    portraitIndex: 0,
    loot: itemIds.map((itemId) => ({ itemId, name: `item ${itemId}`, rarity: 'common' })),
    tiers: [],
    bests: { solo: null, party: null },
  };
}

describe('orderHunts', () => {
  it('puts the current hunt, then the favourites, first', () => {
    const hunts = [hunt('a'), hunt('b'), hunt('c'), hunt('d')];

    expect(orderHunts(hunts, 'c', ['d', 'c']).map(({ id }) => id)).toEqual(['c', 'd', 'a', 'b']);
  });
});

describe('indexDrops', () => {
  it('lists each item’s hunts once', () => {
    const drops = indexDrops([hunt('a', [1, 1, 2]), hunt('b', [2])]);

    expect(drops.get(1)?.hunts.map(({ id }) => id)).toEqual(['a']);
    expect(drops.get(2)?.hunts.map(({ id }) => id)).toEqual(['a', 'b']);
  });
});

describe('matchesLootFilter', () => {
  const facts = { slot: 'ring', creatureProductIds: [2], imbuementMaterialIds: [3] };

  it('follows the depot’s categories and the imbuement materials', () => {
    expect(matchesLootFilter(1, null, facts)).toBe(true);
    expect(matchesLootFilter(1, 'ring', facts)).toBe(true);
    expect(matchesLootFilter(1, 'creature', facts)).toBe(false);
    expect(matchesLootFilter(2, 'creature', facts)).toBe(true);
    expect(matchesLootFilter(3, 'imbuement', facts)).toBe(true);
    expect(matchesLootFilter(1, 'imbuement', facts)).toBe(false);
  });
});

describe('withoutCoins', () => {
  it('takes the coins out of every hunt’s loot', () => {
    const [shown] = withoutCoins([hunt('a', [3031, 1, 3035, 3043])]);

    expect(shown.loot.map(({ itemId }) => itemId)).toEqual([1]);
  });
});
