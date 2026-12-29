import { describeCompactStats } from '@renderer/screens/market/describeCompactStats';
import { createItemStats } from '@tests/shared/support/createItemStats';
import { describe, expect, test } from 'vitest';

describe('describeCompactStats', () => {
  test('says nothing of an item with no numbers', () => {
    expect(describeCompactStats(createItemStats(), 0, undefined)).toEqual([]);
  });

  test('keeps element damage with the attack, and alone only without one', () => {
    const fire = { elementalDamage: 26, elementalType: 'fire' };
    const element = { element: 'fire', damage: 26 };

    expect(describeCompactStats(createItemStats({ ...fire, attack: 25 }), 0, undefined)).toEqual([
      { label: 'Attack', value: '25', element },
    ]);
    expect(describeCompactStats(createItemStats(fire), 0, undefined)).toEqual([
      { label: 'Damage', value: '', element },
    ]);
  });

  test("puts the attack and what wearing takes first, then bonuses and the tier's effect", () => {
    const sword = createItemStats({
      slot: 'weapon',
      attack: 50,
      classification: 4,
      imbuementSlots: 2,
      skillBonuses: { sword: 3 },
    });
    const said = describeCompactStats(sword, 1, { level: 80, vocations: ['knight'] });

    expect(said.map(({ label, value }) => `${label} ${value}`.trim())).toEqual([
      'Attack 50',
      'Level 80',
      'Knight',
      'Sword fighting +3',
      'Onslaught 0.5%',
      'Damage +2%',
      'Imbuement slots 2',
    ]);
  });
});
