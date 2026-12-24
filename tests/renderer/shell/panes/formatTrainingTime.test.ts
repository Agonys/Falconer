import { formatTrainingTime } from '@renderer/shell/panes/formatTrainingTime';
import { describe, expect, it } from 'vitest';

describe('formatTrainingTime', () => {
  it.each([
    [45_000, '45s'],
    [12 * 60_000, '12m'],
    [10_700_000, '2h 58m'],
    [(3 * 24 + 4) * 3_600_000, '3d 4h'],
  ])('writes %i ms as %s', (ms, text) => {
    expect(formatTrainingTime(ms)).toBe(text);
  });
});
