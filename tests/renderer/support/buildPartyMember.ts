import type { InGamePartyMember } from '@shared/views/GameViewCharacter';

/** A member of a party who has done nothing yet. */
export function buildPartyMember(overrides: Partial<InGamePartyMember> = {}): InGamePartyMember {
  return {
    id: 1,
    name: 'Griceus',
    level: 178,
    vocation: 'knight',
    healthPercent: 100,
    manaPercent: 100,
    damage: 0,
    healing: 0,
    damagePerSecond: 0,
    healingPerSecond: 0,
    staminaMinutes: null,
    spentGold: null,
    isLeader: false,
    ...overrides,
  };
}
