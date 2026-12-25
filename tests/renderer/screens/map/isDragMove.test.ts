import { isDragMove } from '@renderer/screens/map/isDragMove';
import { describe, expect, it } from 'vitest';

describe('isDragMove', () => {
  it('takes a press that barely moves for a click', () => {
    expect(isDragMove(0, 0)).toBe(false);
    expect(isDragMove(2, 2)).toBe(false);
  });

  it('takes 3 px or more, in any direction, for a drag', () => {
    expect(isDragMove(-3, 0)).toBe(true);
    expect(isDragMove(0, 40)).toBe(true);
  });
});
