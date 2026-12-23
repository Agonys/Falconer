import { toItemStats } from '@core/messages/toItemStats';
import { describeStats } from '@renderer/components/itemTooltip/describeStats';
import { describe, expect, it } from 'vitest';

describe('describeStats', () => {
  it('says only what the item has, with regeneration as multipliers', () => {
    const item = toItemStats({
      itemId: 1,
      name: 'axe',
      attack: 40,
      defense: 0,
      elementalDamage: 11,
      elementalType: 'fire',
      skillBonuses: { axe: 2 },
      protection: { fire: -5 },
      regeneration: { health: 2.5, mana: 1 },
    });

    expect(item && describeStats(item)).toEqual({
      core: [{ label: 'Attack', value: '40' }],
      element: { element: 'fire', damage: 11 },
      bonuses: [
        { label: 'Axe fighting', value: '+2', isLoss: false },
        { label: 'HP regeneration', value: '×2.5', isLoss: false },
        { label: 'Fire protection', value: '−5%', isLoss: true },
      ],
    });
  });
});
