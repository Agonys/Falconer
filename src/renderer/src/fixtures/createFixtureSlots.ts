import type { Character } from '@renderer/types/character';
import type { Slot } from '@renderer/types/slot';

/** Fake characters for the layout prototype. Nothing here comes from the game. */
export function createFixtureCharacters(): Character[] {
  return [
    {
      id: 'character-1',
      name: 'Aldric',
      vocation: 'Elite Knight',
      level: 1927,
      isPartyLeader: true,
      activity: 'Hunting 8:40h',
      place: 'Rat Den',
      mode: 'regular',
      viewId: 'game',
      healthPercent: 92,
      manaPercent: 40,
      experiencePercent: 61,
      experiencePerHour: 4_200_000,
      profitPerHour: 310_000,
      wastePerHour: 95_000,
      sessionMinutes: 520,
    },
    {
      id: 'character-2',
      name: 'Brynja',
      vocation: 'Elder Druid',
      level: 980,
      isPartyLeader: false,
      activity: 'Hunting 2:15h',
      place: 'Orc Fortress',
      mode: 'minimal',
      viewId: 'hunt',
      healthPercent: 100,
      manaPercent: 78,
      experiencePercent: 23,
      experiencePerHour: 1_150_000,
      profitPerHour: 84_000,
      wastePerHour: 41_000,
      sessionMinutes: 135,
    },
    {
      id: 'character-3',
      name: 'Corvin',
      vocation: 'Royal Paladin',
      level: 1204,
      isPartyLeader: false,
      activity: 'Training',
      place: 'Temple',
      mode: 'minimal',
      viewId: 'session',
      healthPercent: 27,
      manaPercent: 100,
      experiencePercent: 88,
      experiencePerHour: 0,
      profitPerHour: 0,
      wastePerHour: 0,
      sessionMinutes: 45,
    },
  ];
}

/** The four slots: three in game, the fourth logged in but not in game. */
export function createFixtureSlots(): Slot[] {
  const characters = createFixtureCharacters();

  return [
    ...characters.map((character, index) => ({
      id: `slot-${index + 1}`,
      character,
      isLoggedIn: true,
      rememberedName: character.name,
      isSitePageOpen: false,
    })),
    {
      id: 'slot-4',
      character: null,
      isLoggedIn: true,
      rememberedName: 'Dagny',
      isSitePageOpen: false,
    },
  ];
}
