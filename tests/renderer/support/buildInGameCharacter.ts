import type { InGameCharacter } from '@shared/views/GameViewCharacter';

/** A character as the game's page says it is, in town and alone. */
export function buildInGameCharacter(overrides: Partial<InGameCharacter> = {}): InGameCharacter {
  return {
    playerId: 2,
    name: 'Sekional',
    level: 226,
    vocation: 'sorcerer',
    healthPercent: 80,
    manaPercent: 35,
    stats: null,
    manaShield: null,
    huntName: null,
    boss: null,
    isInCity: true,
    isInTown: true,
    training: null,
    party: null,
    partyLeaderId: null,
    isPartyLeader: false,
    huntSessionEndsAt: null,
    isPremium: null,
    hunt: null,
    ammoItemIds: [],
    ...overrides,
  };
}
