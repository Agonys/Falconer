import type { HuntRouteLap } from '@shared/views/HuntRoute';
import type { RouteTimes } from './listRouteTimes';

export type StopState = 'done' | 'current' | 'pending';

/** The lap being walked; a time is null where nothing says it. */
export interface CurrentLap {
  /** Out of the lap, from 0 to 1; null while the game doesn't say. */
  done: number | null;
  isChanging: boolean;
  elapsedMs: number | null;
  /** `elapsedMs` is from `done` of the measured lap: its start wasn't heard. */
  isElapsedRough: boolean;
  /** When it starts and should end, counted from the first stop's start. */
  startsAtMs: number | null;
  endsAtMs: number | null;
}

export interface RouteProgress {
  /** From 0. */
  currentIndex: number;
  current: CurrentLap;
  /** Into one lap of every stop, and what's left of it; null while a lap it needs is unknown. */
  elapsedMs: number | null;
  leftMs: number | null;
}

export function stateOfStop(index: number, currentIndex: number): StopState {
  if (index === currentIndex) return 'current';

  return index < currentIndex ? 'done' : 'pending';
}

/** null as soon as one of them is. */
function sum(times: (number | null)[]): number | null {
  return times.reduce<number | null>(
    (total, ms) => (total === null || ms === null ? null : total + ms),
    0,
  );
}

function add(one: number | null, other: number | null): number | null {
  return sum([one, other]);
}

function readDone(lap: HuntRouteLap | null): number | null {
  if (!lap) return null;

  return lap.isChanging ? 1 : Math.min(1, lap.at / lap.total);
}

/** Where a running route is; null while `currentIndex` is no stop of it. */
export function readRouteProgress(
  { stops }: RouteTimes,
  currentIndex: number,
  lap: HuntRouteLap | null,
  now: number,
): RouteProgress | null {
  const stop = stops[currentIndex];
  if (!stop) return null;

  const walk = lap?.huntId === stop.huntId ? lap : null;
  const done = readDone(walk);
  const estimate = stop.lapMs !== null && done !== null ? stop.lapMs * done : null;
  const startedAt = walk?.startedAt ?? null;
  const elapsedMs = startedAt === null ? estimate : Math.max(0, now - startedAt);
  const startsAtMs = sum(stops.slice(0, currentIndex).map(({ lapMs }) => lapMs));
  const leftOfLap = stop.lapMs !== null && done !== null ? stop.lapMs * (1 - done) : null;
  const after = sum(stops.slice(currentIndex + 1).map(({ lapMs }) => lapMs));

  return {
    currentIndex,
    current: {
      done,
      isChanging: walk?.isChanging === true,
      elapsedMs,
      isElapsedRough: startedAt === null,
      startsAtMs,
      endsAtMs: add(startsAtMs, stop.lapMs),
    },
    elapsedMs: add(startsAtMs, elapsedMs),
    leftMs: add(leftOfLap, after),
  };
}
