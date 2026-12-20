import { toItemStats } from '@core/messages/toItemStats';
import { describeItem } from '@renderer/components/itemTooltip/describeItem';
import { describe, expect, it } from 'vitest';

describe('describeItem', () => {
  it('says only what the item has', () => {
    const item = toItemStats({
      itemId: 1,
      name: 'axe',
      attack: 40,
      defense: 0,
      skillBonuses: { axe: 2 },
      protection: { fire: -5 },
    });

    expect(item && describeItem(item)).toEqual(['Attack 40', '+2 axe', 'Protection fire -5%']);
  });
});
