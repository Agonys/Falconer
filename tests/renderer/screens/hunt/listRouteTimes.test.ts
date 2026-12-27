import { formatLapTime } from '@renderer/screens/hunt/route/formatLapTime';
import { listRouteTimes } from '@renderer/screens/hunt/route/listRouteTimes';
import type { HuntKillRates } from '@shared/views/HuntKillRates';
import { describe, expect, it } from 'vitest';

function laps(tier: number, count: number, ms: number) {
  return { countedMs: 0, kills: {}, laps: { tier, count, ms, kills: {} } };
}

const RATES: HuntKillRates = { a: laps(1, 2, 120_000), b: laps(1, 1, 30_000) };

describe('listRouteTimes', () => {
  it('gives each stop one lap, its share of the round, and the round', () => {
    const times = listRouteTimes(
      [
        { huntId: 'a', tier: 1 },
        { huntId: 'b', tier: 1 },
      ],
      [],
      RATES,
    );

    expect(times.stops.map(({ lapMs }) => lapMs)).toEqual([60_000, 30_000]);
    expect(times.stops[0]?.share).toBeCloseTo(2 / 3);
    expect(times.roundMs).toBe(90_000);
  });

  it('leaves unknown a lap not walked, or walked on another difficulty', () => {
    const times = listRouteTimes(
      [
        { huntId: 'a', tier: 2 },
        { huntId: 'c', tier: 1 },
      ],
      [],
      RATES,
    );

    expect(times.stops.map(({ lapMs }) => lapMs)).toEqual([null, null]);
    expect(times.stops.map(({ share }) => share)).toEqual([null, null]);
    expect(times.roundMs).toBeNull();
  });
});

describe('formatLapTime', () => {
  it('says seconds, then minutes and seconds', () => {
    expect(formatLapTime(45_400)).toBe('45s');
    expect(formatLapTime(125_000)).toBe('2m 05s');
  });
});
