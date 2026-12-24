import { isHuntedMonster } from '@renderer/screens/prey/isHuntedMonster';
import type { HuntSummary } from '@shared/views/HuntSummary';
import { describe, expect, it } from 'vitest';

const cave: HuntSummary = {
  id: 'cave',
  name: 'Cave',
  description: '',
  monsters: [{ name: 'Cave Rat', outfitId: 1, outfitColors: null, bestiaryId: null, elements: {} }],
  portraitIndex: 0,
  loot: [],
  tiers: [],
  bests: { solo: null, party: null },
};

describe('isHuntedMonster', () => {
  it('finds a monster of the current hunt, whatever its letter case', () => {
    expect(isHuntedMonster(cave, 'cave rat')).toBe(true);
  });

  it('leaves out a monster of another hunt', () => {
    expect(isHuntedMonster(cave, 'Manticore')).toBe(false);
  });

  it('finds nothing off a hunt', () => {
    expect(isHuntedMonster(null, 'Cave Rat')).toBe(false);
  });
});
