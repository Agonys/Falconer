import { bestiaryStage } from '@renderer/screens/character/bestiaryStage';
import { describe, expect, it } from 'vitest';

describe('bestiaryStage', () => {
  it('counts towards the first stage', () => {
    expect(bestiaryStage(100, 2500, 0)).toEqual({ tier: 0, progress: 100, size: 2500 });
  });

  it('counts towards the second stage, twice as long, once the first is done', () => {
    expect(bestiaryStage(3000, 2500, 0)).toEqual({ tier: 1, progress: 500, size: 5000 });
  });

  it('goes on past a stage left locked, without raising the tier', () => {
    expect(bestiaryStage(8000, 2500, 0)).toEqual({ tier: 1, progress: 500, size: 10000 });
  });

  it('adds the unlocked stages to the tier', () => {
    expect(bestiaryStage(8000, 2500, 1)).toEqual({ tier: 2, progress: 500, size: 10000 });
  });
});
