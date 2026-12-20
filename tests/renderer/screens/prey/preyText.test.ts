import { describePreyBonus } from '@renderer/screens/prey/describePreyBonus';
import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
import { formatFreeIn, formatPreyTime } from '@renderer/screens/prey/formatPreyTime';
import { describe, expect, it } from 'vitest';

describe('prey texts', () => {
  it('formats times and gold as the game does', () => {
    expect(formatPreyTime(7_182_000)).toBe('01:59:42');
    expect(formatPreyTime(-5)).toBe('00:00:00');
    expect(formatFreeIn(46_260_000)).toBe('12h 51m');
    expect(formatFreeIn(480_000)).toBe('8m');
    expect(formatGoldAmount(13_269_580)).toBe('13.269.580');
  });

  it('describes each boost, and keeps a new one as the game names it', () => {
    for (const type of ['damage', 'defense', 'experience', 'loot']) {
      const boost = describePreyBonus({ type, stars: 1, percent: 9 }, 'Rat');

      expect(boost.value).toBe('+9%');
      expect(boost.description).toContain('Rat');
    }
    expect(describePreyBonus({ type: 'new', stars: 1, percent: 2 }, null).label).toBe('new');
  });
});
