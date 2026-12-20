import { arrangeWindows, countColumns } from '@renderer/screens/character/arrangeWindows';
import { describe, expect, it } from 'vitest';

const WINDOWS = [
  { id: 'overview', column: 0, minWidthPx: 300 },
  { id: 'equipment', column: 1, minWidthPx: 340 },
  { id: 'bestiary', column: 2, minWidthPx: 220 },
];

describe('arrangeWindows', () => {
  it('has finer grids on wider panes', () => {
    expect([616, 1050, 1800].map(countColumns)).toEqual([24, 48, 72]);
  });

  it('stacks everything where two windows don’t fit side by side', () => {
    const arranged = arrangeWindows(WINDOWS, 616, undefined);

    expect(arranged.map(({ x, w }) => [x, w])).toEqual([
      [0, 24],
      [0, 24],
      [0, 24],
    ]);
  });

  it('puts them in three groups on a wide pane', () => {
    const arranged = arrangeWindows(WINDOWS, 1200, undefined);

    expect(arranged.map(({ id, x, w }) => [id, x, w])).toEqual([
      ['overview', 0, 16],
      ['equipment', 16, 16],
      ['bestiary', 32, 16],
    ]);
  });

  it('keeps the player’s places, never narrower than a window’s text', () => {
    const saved = { bestiary: { x: 47, y: 0, w: 1, h: 20 } };
    const bestiary = arrangeWindows(WINDOWS, 1200, saved).find(({ id }) => id === 'bestiary');

    expect(bestiary).toEqual({ id: 'bestiary', x: 39, y: 0, w: 9, h: 20, minW: 9 });
  });
});
