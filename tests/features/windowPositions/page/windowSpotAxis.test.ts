import { placeAxis, readAxis } from '@features/windowPositions/page/windowSpotAxis';
import { describe, expect, it } from 'vitest';

const MAP = { start: 100, end: 1100 };

describe('readAxis', () => {
  it('measures from the start edge when the window is nearer to it', () => {
    expect(readAxis({ start: 130, end: 330 }, MAP)).toEqual({ edge: 'start', offsetPx: 30 });
  });

  it('measures from the end edge when the window is nearer to it', () => {
    expect(readAxis({ start: 800, end: 1090 }, MAP)).toEqual({ edge: 'end', offsetPx: 10 });
  });
});

describe('placeAxis', () => {
  it('keeps a window at its distance from the end edge on a larger map', () => {
    const largerMap = { start: 100, end: 2100 };

    expect(placeAxis({ edge: 'end', offsetPx: 10 }, 290, largerMap, 2200)).toBe(1800);
  });

  it('keeps a window flush under the map’s top whatever the map’s height', () => {
    expect(placeAxis({ edge: 'start', offsetPx: 0 }, 200, MAP, 1200)).toBe(100);
  });

  it.each([
    { case: 'past the end of the page', spot: { edge: 'start', offsetPx: 1500 }, expected: 900 },
    { case: 'before the start of the page', spot: { edge: 'end', offsetPx: 1500 }, expected: 0 },
  ] as const)('keeps a window $case on the page', ({ spot, expected }) => {
    expect(placeAxis(spot, 300, MAP, 1200)).toBe(expected);
  });
});
