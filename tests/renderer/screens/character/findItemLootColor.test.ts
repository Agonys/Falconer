import { findItemLootColor } from '@renderer/screens/character/findItemLootColor';
import type { LootColorSettings } from '@shared/settings/lootColors';
import type { SheetItem } from '@shared/views/CharacterSheet';
import { describe, expect, it } from 'vitest';

const SETTINGS: LootColorSettings = {
  isOn: true,
  rules: [
    { id: 'high', color: '#ff0000', min: 1000, max: null },
    { id: 'rest', color: '#00ff00', min: null, max: null },
  ],
};

const item = (prices: Partial<SheetItem>) => ({ itemId: 1, count: 1, ...prices }) as SheetItem;

describe('findItemLootColor', () => {
  it('takes the first range the value by the item’s choice is in', () => {
    const prices = { npcValue: 5, auctionValue: 2000 };

    expect(findItemLootColor(item(prices), SETTINGS)).toBe('#00ff00');
    expect(
      findItemLootColor(item({ ...prices, analyzerValue: { mode: 'auction' } }), SETTINGS),
    ).toBe('#ff0000');
  });

  it('colours nothing while off or not yet read', () => {
    expect(findItemLootColor(item({}), { ...SETTINGS, isOn: false })).toBeNull();
    expect(findItemLootColor(item({}), null)).toBeNull();
  });
});
