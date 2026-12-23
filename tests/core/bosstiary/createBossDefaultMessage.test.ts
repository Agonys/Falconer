import type { Bosstiary } from '@core/bosstiary/Bosstiary';
import { createBossDefaultMessage } from '@core/bosstiary/createBossDefaultMessage';
import { describe, expect, it } from 'vitest';

const BOSSTIARY: Bosstiary = {
  points: 29,
  kills: 29,
  bosses: [
    {
      id: 'jaul',
      name: 'Jaul',
      outfitId: 1,
      outfitColors: null,
      outfitAddons: 0,
      kills: 10,
      stars: 1,
      nextStarAt: 20,
      classification: 2,
      defaultStars: 0,
    },
  ],
};

describe('createBossDefaultMessage', () => {
  it('sends the open stars chosen, or none', () => {
    expect(createBossDefaultMessage(BOSSTIARY, 'jaul', 1)).toEqual({
      type: 'bosstiary-pattern',
      bossId: 'jaul',
      stars: 1,
    });
    expect(createBossDefaultMessage(BOSSTIARY, 'jaul', 0)).toMatchObject({ stars: 0 });
  });

  it('sends nothing for stars not open, an unknown boss or an unasked list', () => {
    expect(createBossDefaultMessage(BOSSTIARY, 'jaul', 2)).toBeNull();
    expect(createBossDefaultMessage(BOSSTIARY, 'jaul', 0.5)).toBeNull();
    expect(createBossDefaultMessage(BOSSTIARY, 'jaul', -1)).toBeNull();
    expect(createBossDefaultMessage(BOSSTIARY, 'oberon', 0)).toBeNull();
    expect(createBossDefaultMessage(null, 'jaul', 0)).toBeNull();
  });
});
