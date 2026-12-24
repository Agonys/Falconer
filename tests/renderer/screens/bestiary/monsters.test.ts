import { filterMonsters } from '@renderer/screens/bestiary/filterMonsters';
import { listBestiaryMonsters } from '@renderer/screens/bestiary/listBestiaryMonsters';
import { listCategories } from '@renderer/screens/bestiary/listCategories';
import type { MonsterStats } from '@shared/views/Cyclopedia';
import { describe, expect, it } from 'vitest';

function buildStats(name: string, bestiaryClass: string): MonsterStats {
  return {
    name,
    bestiaryClass,
    outfitId: 1,
    outfitColors: null,
    maxHealth: 1,
    experience: 1,
    speed: 1,
    attack: { min: 0, max: 1, intervalMs: 2000 },
    elements: {},
    drops: [],
    killsRequired: 100,
  };
}

const MONSTERS = listBestiaryMonsters(
  {
    rat: buildStats('Rat', 'Mammal'),
    vampire: buildStats('Vampire', 'Undead'),
    badger: buildStats('Badger', 'Mammal'),
  },
  { kills: { vampire: 50 }, stages: {}, killsRequired: 100, progress: null, unlockAnswer: null },
);

describe('the bestiary’s monsters', () => {
  it('come nearest to their next stage first, then by name', () => {
    expect(MONSTERS.map(({ id }) => id)).toEqual(['vampire', 'badger', 'rat']);
    expect(MONSTERS[0]).toMatchObject({ kills: 50, entry: { percent: 50 } });
  });

  it('are searched by name inside the category', () => {
    const find = (category: string | null, query: string) =>
      filterMonsters(MONSTERS, category, query).map(({ id }) => id);

    expect(find(null, ' VAMP ')).toEqual(['vampire']);
    expect(find('Mammal', '')).toEqual(['badger', 'rat']);
    expect(find('Mammal', 'vamp')).toEqual([]);
  });

  it('are counted by category', () => {
    expect(listCategories(MONSTERS)).toEqual([
      { name: 'Mammal', count: 2 },
      { name: 'Undead', count: 1 },
    ]);
  });
});
