import {
  listRecordedHunts,
  listTopHuntIds,
  rankHunts,
} from '@renderer/screens/hunt/analysis/rankHunts';
import type { HuntSummary } from '@shared/views/HuntSummary';
import { describe, expect, it } from 'vitest';

function hunt(id: string, bests: Partial<HuntSummary['bests']>): HuntSummary {
  return {
    id,
    name: id.toUpperCase(),
    description: '',
    monsters: [],
    portraitIndex: 0,
    loot: [],
    tiers: [],
    bests: { solo: null, party: null, ...bests },
  };
}

const HUNTS = [
  hunt('a', { solo: { experiencePerHour: 100, balancePerHour: -5 } }),
  hunt('b', { party: { experiencePerHour: 900, balancePerHour: 1 } }),
  hunt('c', { solo: { experiencePerHour: 50, balancePerHour: 20 } }),
  hunt('d', {}),
];

describe('listRecordedHunts', () => {
  it('keeps only the hunts with a record of the chosen kind', () => {
    expect(listRecordedHunts(HUNTS, 'solo').map(({ id }) => id)).toEqual(['a', 'c']);
    expect(listRecordedHunts(HUNTS, 'party')).toEqual([
      { id: 'b', name: 'B', face: null, experiencePerHour: 900, balancePerHour: 1 },
    ]);
  });
});

describe('rankHunts', () => {
  it('puts the best of the measure first', () => {
    const solo = listRecordedHunts(HUNTS, 'solo');

    expect(rankHunts(solo, 'balancePerHour').map(({ id }) => id)).toEqual(['c', 'a']);
    expect(rankHunts(solo, 'experiencePerHour').map(({ id }) => id)).toEqual(['a', 'c']);
  });
});

describe('listTopHuntIds', () => {
  it('takes the best of either measure, each hunt once', () => {
    const solo = listRecordedHunts(HUNTS, 'solo');

    expect([...listTopHuntIds(solo, 1)]).toEqual(['c', 'a']);
    expect(listTopHuntIds(solo, 5).size).toBe(2);
  });
});
