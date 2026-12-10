import type { Character } from '@renderer/types/character';

/** A regular-mode character on the game page; override only what the test is about. */
export function buildCharacter(overrides: Partial<Character> = {}): Character {
  return {
    id: 'character-1',
    name: 'Aldric',
    vocation: 'Elite Knight',
    level: 1000,
    isPartyLeader: false,
    activity: 'Hunting 1:00h',
    place: 'Rat Den',
    mode: 'regular',
    viewId: 'game',
    healthPercent: 100,
    manaPercent: 100,
    experiencePercent: 0,
    experiencePerHour: 0,
    profitPerHour: 0,
    wastePerHour: 0,
    sessionMinutes: 0,
    ...overrides,
  };
}
