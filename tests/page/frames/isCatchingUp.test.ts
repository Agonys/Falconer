import { isCatchingUp } from '@page/frames/isCatchingUp';
import { describe, expect, it } from 'vitest';

describe('isCatchingUp', () => {
  it.each([
    { case: 'drawing steadily', lastFrameAt: 9_990, resumedAt: 0, expected: false },
    { case: 'no frame for over half a second', lastFrameAt: 9_400, resumedAt: 0, expected: true },
    {
      case: 'drawing again for under a second',
      lastFrameAt: 9_990,
      resumedAt: 9_200,
      expected: true,
    },
    {
      case: 'drawing again for over a second',
      lastFrameAt: 9_990,
      resumedAt: 8_900,
      expected: false,
    },
  ])('$case: $expected', ({ lastFrameAt, resumedAt, expected }) => {
    expect(isCatchingUp({ now: 10_000, lastFrameAt, resumedAt })).toBe(expected);
  });
});
