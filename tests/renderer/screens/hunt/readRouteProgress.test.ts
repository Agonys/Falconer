import type { RouteTimes } from '@renderer/screens/hunt/route/listRouteTimes';
import { readRouteProgress, stateOfStop } from '@renderer/screens/hunt/route/readRouteProgress';
import type { HuntRouteLap } from '@shared/views/HuntRoute';
import { describe, expect, it } from 'vitest';

function times(...laps: (number | null)[]): RouteTimes {
  const stops = laps.map((lapMs, i) => ({
    huntId: `h${i}`,
    name: `h${i}`,
    hunt: undefined,
    lapMs,
    share: null,
  }));

  return { stops, roundMs: null };
}

const lap: HuntRouteLap = {
  huntId: 'h1',
  at: 10,
  total: 40,
  isChanging: false,
  startedAt: 1_000,
};

describe('readRouteProgress', () => {
  it('counts the stops before and after into elapsed and left', () => {
    const progress = readRouteProgress(times(60_000, 40_000, 20_000), 1, lap, 13_000);

    expect(progress?.current).toMatchObject({
      done: 0.25,
      elapsedMs: 12_000,
      isElapsedRough: false,
      startsAtMs: 60_000,
      endsAtMs: 100_000,
    });
    expect(progress?.elapsedMs).toBe(72_000);
    expect(progress?.leftMs).toBe(50_000);
  });

  it('takes the elapsed time from the lap when its start wasn’t heard', () => {
    const progress = readRouteProgress(times(60_000, 40_000), 1, { ...lap, startedAt: null }, 0);

    expect(progress?.current).toMatchObject({ elapsedMs: 10_000, isElapsedRough: true });
  });

  it('gives no total a lap is missing from', () => {
    const progress = readRouteProgress(times(null, 40_000, null), 1, lap, 13_000);

    expect(progress?.current.elapsedMs).toBe(12_000);
    expect(progress?.elapsedMs).toBeNull();
    expect(progress?.leftMs).toBeNull();
  });

  it('is null while the route doesn’t run', () => {
    expect(readRouteProgress(times(60_000), -1, null, 0)).toBeNull();
  });
});

describe('stateOfStop', () => {
  it('has the ones before done and the ones after pending', () => {
    expect([0, 1, 2].map((i) => stateOfStop(i, 1))).toEqual(['done', 'current', 'pending']);
  });
});
