import { planLootCopy } from '@shared/dispatchLoot/planLootCopy';
import type { HuntLoot } from '@shared/views/HuntSummary';
import type { LootSetup } from '@shared/views/LootSetup';
import { describe, expect, it } from 'vitest';

const COIN = 3031;
const HIDE = 100;
const SWORD = 200;
const loot: HuntLoot[] = [COIN, HIDE, SWORD].map((itemId) => ({
  itemId,
  name: `item ${itemId}`,
  rarity: 'common',
}));
const prices = { [SWORD]: 50 };

function preset(overrides: Partial<LootSetup['preset']> = {}): LootSetup['preset'] {
  return {
    disabledLootIds: [],
    markedItemIds: [],
    routes: {},
    guildItemIds: [HIDE],
    ...overrides,
  };
}

describe('planLootCopy', () => {
  it('lists only the items that differ, never coins', () => {
    const source = preset({ disabledLootIds: [SWORD], markedItemIds: [SWORD] });
    const plan = planLootCopy(loot, source, preset(), prices);

    expect(plan).toEqual({
      entries: [{ itemId: SWORD, autoLoot: false, destination: 'sell' }],
      skippedCount: 0,
      listedCount: 2,
    });
  });

  it('takes a mark off where the source has none', () => {
    const target = preset({ markedItemIds: [HIDE], routes: { [HIDE]: 'depot' } });
    const plan = planLootCopy(loot, preset(), target, prices);

    expect(plan?.entries).toEqual([{ itemId: HIDE, autoLoot: true, destination: null }]);
  });

  it('keeps the target’s destination where it can’t take the source’s, copying Take', () => {
    const source = preset({
      disabledLootIds: [HIDE],
      markedItemIds: [HIDE],
      routes: { [HIDE]: 'guild' },
    });
    const plan = planLootCopy(loot, source, preset({ guildItemIds: [] }), prices);

    expect(plan?.skippedCount).toBe(1);
    expect(plan?.entries).toEqual([{ itemId: HIDE, autoLoot: false, destination: null }]);
  });

  it('is done when what is left can’t be set', () => {
    const source = preset({ markedItemIds: [HIDE], routes: { [HIDE]: 'guild' } });
    const plan = planLootCopy(loot, source, preset({ guildItemIds: [] }), prices);

    expect(plan).toEqual({ entries: [], skippedCount: 1, listedCount: 2 });
  });

  it('plans nothing before both sides and the prices are said', () => {
    expect(planLootCopy(loot, preset(), preset({ markedItemIds: null }), prices)).toBeNull();
    expect(planLootCopy(loot, preset({ disabledLootIds: null }), preset(), prices)).toBeNull();
    expect(planLootCopy(loot, preset(), preset(), {})).toBeNull();
  });
});
