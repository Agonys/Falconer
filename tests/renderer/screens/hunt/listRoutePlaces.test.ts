import { listRoutePlaces } from '@renderer/screens/hunt/route/listRoutePlaces';
import { describe, expect, it } from 'vitest';

const STOPS = ['a', 'b', 'c', 'd'].map((huntId, tier) => ({ huntId, tier }));

/** A letter a place: the hunt, "_" for the drop spot, "." for an empty one. */
function show(huntId: string, target: number | null, isDropped = false): string {
  return listRoutePlaces(STOPS, { huntId, target, isDropped }, 6)
    .map(({ stop, isGap }) => (isGap ? '_' : (stop?.huntId ?? '.')))
    .join('');
}

describe('listRoutePlaces', () => {
  it('shows the route as it is without a drag, or with the cursor off the places', () => {
    expect(listRoutePlaces(STOPS, null, 6).map(({ stop }) => stop?.huntId)).toEqual([
      'a',
      'b',
      'c',
      'd',
      undefined,
      undefined,
    ]);
    expect(show('b', null)).toBe('abcd..');
  });

  it('shifts the hunts from the hovered place and leaves the drop spot there', () => {
    expect(show('d', 1)).toBe('a_bc..');
    expect(show('a', 2)).toBe('bc_d..');
    expect(show('b', 1)).toBe('a_cd..');
  });

  it('puts the drop spot at the end over an empty place', () => {
    expect(show('a', 5)).toBe('bcd_..');
  });

  it('shows the dropped card in its new place', () => {
    expect(show('d', 1, true)).toBe('adbc..');
  });
});
