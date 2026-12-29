import { filterHunts } from '@renderer/screens/hunt/list/filterHunts';
import { createHuntMonster } from '@tests/shared/support/createHuntMonster';
import { createHuntSummary } from '@tests/shared/support/createHuntSummary';
import { describe, expect, it } from 'vitest';

const hunt = (name: string, monsterNames: string[]) =>
  createHuntSummary({ name, monsters: monsterNames.map((monster) => createHuntMonster(monster)) });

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
