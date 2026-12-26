import { describeCompactStats } from '@renderer/screens/market/describeCompactStats';
import type { ItemStats } from '@shared/views/Cyclopedia';
import { describe, expect, test } from 'vitest';

const NOTHING: ItemStats = {
  name: 'acorn',
  attack: 0,
  defense: 0,
  armor: 0,
  weight: 10,
  range: 0,
  classification: 0,
  imbuementSlots: 0,
  charges: 0,
  durationMs: 0,
  magicLevelBonus: 0,
  speedBonus: 0,
  elementalDamage: 0,
  elementalType: null,
  lifeLeech: 0,
  manaLeech: 0,
  criticalChance: 0,
  criticalExtra: 0,
  twoHanded: false,
  skillBonuses: {},
  protection: {},
  regeneration: null,
};

describe('describeCompactStats', () => {
  test('says nothing of an item with no numbers', () => {
    expect(describeCompactStats(NOTHING, 0, undefined)).toEqual([]);
  });

  test('keeps element damage with the attack, and alone only without one', () => {
    const fire = { elementalDamage: 26, elementalType: 'fire' };
    const element = { element: 'fire', damage: 26 };

    expect(describeCompactStats({ ...NOTHING, ...fire, attack: 25 }, 0, undefined)).toEqual([
      { label: 'Attack', value: '25', element },
    ]);
    expect(describeCompactStats({ ...NOTHING, ...fire }, 0, undefined)).toEqual([
      { label: 'Damage', value: '', element },
    ]);
  });

  test("puts the attack and what wearing takes first, then bonuses and the tier's effect", () => {
    const sword: ItemStats = {
      ...NOTHING,
      slot: 'weapon',
      attack: 50,
      classification: 4,
      imbuementSlots: 2,
      skillBonuses: { sword: 3 },
    };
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
