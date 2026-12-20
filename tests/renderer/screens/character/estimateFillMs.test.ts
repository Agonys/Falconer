import { estimateFillMs } from '@renderer/screens/character/estimateFillMs';
import { describe, expect, it } from 'vitest';

const STAGE = { tier: 1, progress: 400, size: 1000 };

describe('how long until a bestiary stage is filled', () => {
  it('goes by the kill rate of the hunt', () => {
    expect(estimateFillMs(STAGE, 100, 600_000)).toBe(3_600_000);
  });

  it('says nothing without a rate to go by', () => {
    expect(estimateFillMs(STAGE, 0, 600_000)).toBeNull();
    expect(estimateFillMs(STAGE, 5, 1000)).toBeNull();
    expect(estimateFillMs({ ...STAGE, progress: 1000 }, 100, 600_000)).toBeNull();
  });
});
