import { findNearestPoint } from '@renderer/screens/hunt/analysis/findNearestPoint';
import { describe, expect, it } from 'vitest';

const POINTS = [
  { id: 'a', x: 0, y: 0 },
  { id: 'b', x: 10, y: 0 },
];

describe('findNearestPoint', () => {
  it('takes the closest point within reach', () => {
    expect(findNearestPoint(POINTS, 7, 0, 20)?.id).toBe('b');
  });

  it('takes none out of reach', () => {
    expect(findNearestPoint(POINTS, 50, 50, 20)).toBeNull();
  });
});
