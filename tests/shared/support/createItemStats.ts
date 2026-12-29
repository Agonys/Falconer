import type { ItemStats } from '@shared/views/Cyclopedia';

/** What an item does; without the fields given, nothing. */
export function createItemStats(fields: Partial<ItemStats> = {}): ItemStats {
  return {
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
    ...fields,
  };
}
