import { describeAccount } from '@renderer/screens/character/describeAccount';
import { partyShareBonus } from '@renderer/screens/character/partyShareBonus';
import { shareRange } from '@renderer/screens/character/shareRange';
import { describe, expect, it } from 'vitest';

const members = (...vocations: string[]) => vocations.map((vocation) => ({ vocation }));

describe('the character card’s formulas', () => {
  it('gives the levels experience is shared with', () => {
    expect(shareRange(353)).toEqual({ min: 236, max: 529 });
  });

  it('grows the party bonus with different vocations', () => {
    expect(partyShareBonus(members('knight'))).toBeNull();
    expect(partyShareBonus(members('knight', 'knight'))).toBeCloseTo(1.2);
    expect(partyShareBonus(members('knight', 'paladin', 'druid', 'sorcerer'))).toBeCloseTo(2);
  });

  it('says how long premium lasts', () => {
    expect(describeAccount(false, null, 0)).toBe('Free');
    expect(describeAccount(true, 90_000_000, 0)).toBe('Premium · 2 days left');
  });
});
