import { moveStop } from '@renderer/screens/hunt/route/moveStop';
import { describe, expect, it } from 'vitest';

const STOPS = ['a', 'b', 'c', 'd'].map((huntId, tier) => ({ huntId, tier }));

function order(huntId: string, to: number): string {
  return moveStop(STOPS, huntId, to)
    .map((stop) => stop.huntId)
    .join('');
}

describe('moveStop', () => {
  it('shifts the hunts between over', () => {
    expect(order('a', 2)).toBe('bcad');
    expect(order('d', 1)).toBe('adbc');
  });

  it('takes a place past the last stop for the end', () => {
    expect(order('b', 9)).toBe('acdb');
  });

  it('keeps each hunt’s difficulty', () => {
    expect(moveStop(STOPS, 'c', 0)[0]).toEqual({ huntId: 'c', tier: 2 });
  });

  it('gives the same list when nothing moves', () => {
    expect(moveStop(STOPS, 'b', 1)).toBe(STOPS);
    expect(moveStop(STOPS, 'd', 9)).toBe(STOPS);
    expect(moveStop(STOPS, 'x', 0)).toBe(STOPS);
  });
});
