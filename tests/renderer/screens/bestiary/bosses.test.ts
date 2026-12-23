import { describeNextStar } from '@renderer/screens/bestiary/describeNextStar';
import { listBossDefaults } from '@renderer/screens/bestiary/listBossDefaults';
import { rankBosses } from '@renderer/screens/bestiary/rankBosses';
import type { Boss } from '@shared/views/Bosstiary';
import { describe, expect, it } from 'vitest';

function buildBoss(id: string, kills: number, overrides: Partial<Boss> = {}): Boss {
  return {
    id,
    name: id,
    outfitId: 1,
    outfitColors: null,
    outfitAddons: 0,
    kills,
    stars: 0,
    nextStarAt: 5,
    classification: 2,
    defaultStars: 0,
    ...overrides,
  };
}

const ids = (bosses: Boss[]) => bosses.map(({ id }) => id);

describe('rankBosses', () => {
  it('puts the three killed most apart, and the others by kills, then name', () => {
    const bosses = [
      ['d', 0],
      ['a', 1],
      ['c', 7],
      ['b', 10],
      ['e', 6],
      ['f', 0],
    ] as const;
    const { top, others } = rankBosses(bosses.map(([id, kills]) => buildBoss(id, kills)));

    expect(ids(top)).toEqual(['b', 'c', 'e']);
    expect(ids(others)).toEqual(['a', 'd', 'f']);
  });

  it('puts no boss never killed on top', () => {
    const { top, others } = rankBosses([buildBoss('a', 0), buildBoss('b', 1)]);

    expect(ids(top)).toEqual(['b']);
    expect(ids(others)).toEqual(['a']);
  });
});

describe('describeNextStar', () => {
  it('says the kills left', () => {
    expect(describeNextStar(buildBoss('a', 5, { nextStarAt: 20 }))).toBe(
      '15 more kills for the next star',
    );
    expect(describeNextStar(buildBoss('a', 4))).toBe('1 more kill for the next star');
    expect(describeNextStar(buildBoss('a', 90, { nextStarAt: null }))).toBe('All three stars open');
  });
});

describe('listBossDefaults', () => {
  it('lists the stars with their cost, only the open ones to choose', () => {
    expect(listBossDefaults(buildBoss('a', 5, { stars: 1 }))).toEqual([
      { stars: 0, label: 'None', isOpen: true },
      { stars: 1, label: '★ 5 pts · 50k', isOpen: true },
      { stars: 2, label: '★★ 10 pts · 135k', isOpen: false },
      { stars: 3, label: '★★★ 15 pts · 250k', isOpen: false },
    ]);
  });
});
