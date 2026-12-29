import { findMonsterHunts } from '@renderer/screens/prey/findMonsterHunts';
import { fitHuntBadges } from '@renderer/screens/prey/fitHuntBadges';
import { createHuntMonster } from '@tests/shared/support/createHuntMonster';
import { createHuntSummary } from '@tests/shared/support/createHuntSummary';
import { describe, expect, it } from 'vitest';

const hunt = (name: string, ...monsterNames: string[]) =>
  createHuntSummary({
    id: name,
    name,
    monsters: monsterNames.map((monster) => createHuntMonster(monster)),
  });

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
