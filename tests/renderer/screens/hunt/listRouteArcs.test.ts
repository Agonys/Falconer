import { listRouteArcs, MIN_ARC } from '@renderer/screens/hunt/route/listRouteArcs';
import type { RouteTimes } from '@renderer/screens/hunt/route/listRouteTimes';
import { trackPoint } from '@renderer/screens/hunt/route/trackPoint';
import { describe, expect, it } from 'vitest';

function times(...shares: (number | null)[]): RouteTimes {
  const stops = shares.map((share, i) => ({
    huntId: `h${i}`,
    name: `h${i}`,
    hunt: undefined,
    lapMs: null,
    share,
  }));

  return { stops, roundMs: null };
}

describe('listRouteArcs', () => {
  it('fills the loop by each share, over the least a stop gets', () => {
    const [long, short] = listRouteArcs(times(0.99, 0.01));

    expect(short?.length).toBeCloseTo(MIN_ARC + 0.01 * (1 - 2 * MIN_ARC));
    expect(short?.from).toBeCloseTo(long?.length ?? 0);
    expect((long?.length ?? 0) + (short?.length ?? 0)).toBeCloseTo(1);
  });

  it('draws all alike while a lap is unknown', () => {
    expect(listRouteArcs(times(null, null, null, null)).map((arc) => arc.length)).toEqual([
      0.25, 0.25, 0.25, 0.25,
    ]);
  });
});

describe('trackPoint', () => {
  it('goes round clockwise from the top’s middle', () => {
    const rounded = [0, 0.25, 0.5, 0.75].map((at) => {
      const { x, y } = trackPoint(at);

      return [Math.round(x), Math.round(y)];
    });

    expect(rounded).toEqual([
      [150, 50],
      [250, 150],
      [150, 250],
      [50, 150],
    ]);
  });
});
