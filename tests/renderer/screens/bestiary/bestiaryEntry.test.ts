import { bestiaryEntry } from '@renderer/screens/bestiary/bestiaryEntry';
import { listBestiaryStages } from '@renderer/screens/bestiary/listBestiaryStages';
import { describe, expect, it } from 'vitest';

describe('bestiaryEntry', () => {
  it('counts towards the first stage', () => {
    expect(bestiaryEntry(2331, 2500, 0)).toMatchObject({
      tier: 0,
      progress: 2331,
      size: 2500,
      isReady: false,
    });
  });

  // The two entries the game's Cyclopedia showed: 53,172 / 20,000 ★3 and 63,196 / 10,000 ★2.
  it('stays at the stage to unlock when the kills are past it, as the Cyclopedia', () => {
    expect(bestiaryEntry(70672, 2500, 2)).toEqual({
      tier: 3,
      progress: 53172,
      size: 20000,
      isReady: true,
      percent: 100,
    });
    expect(bestiaryEntry(70696, 2500, 1)).toMatchObject({ tier: 2, progress: 63196, size: 10000 });
  });

  it('is empty for a monster without a bestiary entry', () => {
    expect(bestiaryEntry(10, 0, 0)).toMatchObject({ tier: 0, size: 0, percent: 0 });
  });
});

describe('listBestiaryStages', () => {
  it('lists stages unlocked, ready and locked, with their kills and rewards', () => {
    const stages = listBestiaryStages(bestiaryEntry(70672, 2500, 2), 2500);

    expect(stages.map(({ state }) => state)).toEqual([
      'unlocked',
      'unlocked',
      'unlocked',
      'ready',
      'locked',
    ]);
    expect(stages.map(({ kills }) => kills)).toEqual([2500, 5000, 10000, 20000, 40000]);
    expect(stages[3].rewards).toEqual(['+1% total damage']);
    expect(stages[4].rewards).toEqual(['+1% experience', '+1% boss loot']);
  });

  it('goes further with a locked stage at the end', () => {
    const stages = listBestiaryStages(bestiaryEntry(200_000, 2500, 4), 2500);

    expect(stages.map(({ state }) => state).slice(-2)).toEqual(['ready', 'locked']);
    expect(stages).toHaveLength(7);
  });
});
