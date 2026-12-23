import { findMonsterHunts } from '@renderer/screens/prey/findMonsterHunts';
import { fitHuntBadges } from '@renderer/screens/prey/fitHuntBadges';
import type { HuntSummary } from '@shared/views/HuntSummary';
import { describe, expect, it } from 'vitest';

function hunt(name: string, ...monsterNames: string[]): HuntSummary {
  return {
    id: name,
    name,
    description: '',
    monsters: monsterNames.map((monsterName) => ({
      name: monsterName,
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

describe('prey hunts', () => {
  it('finds the hunts a monster is in', () => {
    const hunts = [hunt('Cave', 'Rat', 'Bat'), hunt('Sewer', 'Bat'), hunt('Peak', 'Manticore')];

    expect(findMonsterHunts(hunts, 'Bat')).toEqual([hunts[0], hunts[1]]);
    expect(findMonsterHunts(hunts, 'Dragon')).toEqual([]);
  });

  it('keeps every badge while they fit, else counts the rest', () => {
    expect(fitHuntBadges(['a', 'b', 'c', 'd'])).toEqual({
      shown: ['a', 'b', 'c', 'd'],
      hidden: [],
    });
    expect(fitHuntBadges(['a', 'b', 'c', 'd', 'e'])).toEqual({
      shown: ['a', 'b', 'c'],
      hidden: ['d', 'e'],
    });
  });
});
