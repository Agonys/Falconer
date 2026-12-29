import { groupByTier } from '@renderer/screens/bestiary/groupByTier';
import { listBestiaryMonsters } from '@renderer/screens/bestiary/listBestiaryMonsters';
import { sortBestiaryMonsters } from '@renderer/screens/bestiary/sortBestiaryMonsters';
import type { BestiarySortCategory, BestiarySortDirection } from '@shared/settings/bestiarySort';
import type { MonsterStats } from '@shared/views/Cyclopedia';
import { describe, expect, it } from 'vitest';

function buildStats(name: string, maxHealth: number, experience: number): MonsterStats {
  return {
    name,
    bestiaryClass: 'Mammal',
    outfitId: 1,
    outfitColors: null,
    maxHealth,
    experience,
    speed: 1,
    attack: { min: 0, max: 1, intervalMs: 2000 },
    elements: {},
    drops: [],
    killsRequired: 100,
  };
}

// Stages end at 100, 300 and 600 kills: Ape and Bat are tier 1, Cat and Dog tier 0.
const MONSTERS = listBestiaryMonsters(
  {
    ape: buildStats('Ape', 30, 2),
    bat: buildStats('Bat', 10, 4),
    cat: buildStats('Cat', 40, 1),
    dog: buildStats('Dog', 20, 3),
  },
  {
    kills: { ape: 140, bat: 200, cat: 90, dog: 30 },
    stages: { ape: 0, bat: 0 },
    killsRequired: 100,
    progress: null,
    unlockAnswer: null,
  },
);

const ids = (sortBy: BestiarySortCategory, direction: BestiarySortDirection) =>
  sortBestiaryMonsters(MONSTERS, { sortBy, direction }).map(({ id }) => id);

describe('sortBestiaryMonsters', () => {
  it.each<{ sortBy: BestiarySortCategory; ascending: string[] }>([
    { sortBy: 'nextTier', ascending: ['ape', 'dog', 'bat', 'cat'] },
    { sortBy: 'kills', ascending: ['dog', 'cat', 'ape', 'bat'] },
    { sortBy: 'name', ascending: ['ape', 'bat', 'cat', 'dog'] },
    { sortBy: 'health', ascending: ['bat', 'dog', 'ape', 'cat'] },
    { sortBy: 'experience', ascending: ['cat', 'ape', 'dog', 'bat'] },
  ])('orders by $sortBy, both ways', ({ sortBy, ascending }) => {
    expect(ids(sortBy, 'ascending')).toEqual(ascending);
    expect(ids(sortBy, 'descending')).toEqual(ascending.toReversed());
  });
});

describe('groupByTier', () => {
  it.each<{ direction: BestiarySortDirection; tierOne: string[]; tierZero: string[] }>([
    { direction: 'ascending', tierOne: ['ape', 'bat'], tierZero: ['dog', 'cat'] },
    { direction: 'descending', tierOne: ['bat', 'ape'], tierZero: ['cat', 'dog'] },
  ])(
    'keeps the highest tier first, with $direction kills inside each',
    ({ direction, tierOne, tierZero }) => {
      const groups = groupByTier(sortBestiaryMonsters(MONSTERS, { sortBy: 'kills', direction }));

      expect(
        groups.map(({ tier, monsters }) => ({ tier, ids: monsters.map(({ id }) => id) })),
      ).toEqual([
        { tier: 1, ids: tierOne },
        { tier: 0, ids: tierZero },
      ]);
    },
  );
});
