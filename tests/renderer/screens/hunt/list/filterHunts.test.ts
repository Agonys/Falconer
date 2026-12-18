import { filterHunts } from '@renderer/screens/hunt/list/filterHunts';
import type { HuntSummary } from '@shared/views/HuntSummary';
import { describe, expect, it } from 'vitest';

function hunt(name: string, monsterNames: string[]): HuntSummary {
  return {
    id: name,
    name,
    description: '',
    monsters: monsterNames.map((monster) => ({
      name: monster,
      outfitId: 1,
      outfitColors: null,
      bestiaryId: null,
      elements: {},
    })),
    portraitIndex: 0,
    loot: [],
    tiers: [],
    bests: { solo: null, party: null },
  };
}

const HUNTS = [
  hunt('Minotaur Maze', ['Minotaur']),
  hunt('Old Mines', ['Rat', 'Orc', 'Minotaur Guard']),
  hunt('Swamp', ['Troll']),
];

const namesFor = (query: string) => filterHunts(HUNTS, query).map(({ name }) => name);

describe('filterHunts', () => {
  it('matches the hunt name and every monster name, whatever the case', () => {
    expect(namesFor('TAUR')).toEqual(['Minotaur Maze', 'Old Mines']);
    expect(namesFor('maze')).toEqual(['Minotaur Maze']);
  });

  it('keeps every hunt for an empty or blank query', () => {
    expect(namesFor('')).toHaveLength(HUNTS.length);
    expect(namesFor('  ')).toHaveLength(HUNTS.length);
  });

  it('finds nothing for a name no hunt has', () => {
    expect(namesFor('dragon')).toEqual([]);
  });
});
