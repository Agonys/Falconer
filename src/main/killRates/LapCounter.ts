import type { SessionState } from '@core/session/SessionState';

/** A lap is counted from its start only: the walk's first reports say 0 to this. */
export const LAP_START_MAX = 2;
/** Steps short of the lap's end that a last report may be: the walk also ends early when moved. */
export const LAP_END_SLACK = 3;
/** Silence longer than this: the lap wasn't heard whole. */
export const MAX_LAP_GAP_MS = 60_000;

export interface CountedLap {
  huntId: string;
  tier: number | null;
  ms: number;
  /** Kills by bestiary species over the lap. */
  kills: Record<string, number>;
}

/** A lap under way. */
interface Lap {
  huntId: string;
  tier: number | null;
  startedAt: number;
  heardAt: number;
  lapAt: number;
  bestiary: Record<string, number>;
}

/** The hunt route's stop being walked; null without one, or out of its hunt. */
function walkedStop({ huntRouteRun, scenarioId }: SessionState) {
  if (!huntRouteRun || huntRouteRun.lapAt === null || huntRouteRun.lapTotal === null) return null;

  const { huntIds, current, lapAt, lapTotal, tier, isChanging } = huntRouteRun;
  const huntId = huntIds[current];

  return huntId && huntId === scenarioId ? { huntId, lapAt, lapTotal, tier, isChanging } : null;
}

function countRise(before: Record<string, number>, after: Record<string, number>) {
  const risen = Object.entries(after).flatMap(([species, count]) => {
    const rise = count - (before[species] ?? 0);

    return rise > 0 ? [[species, rise] as const] : [];
  });

  return Object.fromEntries(risen);
}

/**
 * Follows each character's lap on a hunt route (`hunt-route-run`: `lapAt`, then `changing` once
 * it's over), and says what a whole one took and killed.
 */
export class LapCounter {
  private readonly laps = new Map<string, Lap>();

  /** The lap this change ended; null otherwise. */
  hear(name: string, state: SessionState): CountedLap | null {
    const stop = walkedStop(state);
    const { bestiary } = state;
    if (!stop || !bestiary) {
      this.laps.delete(name);

      return null;
    }

    const now = Date.now();
    const lap = this.laps.get(name);
    const isGoingOn =
      lap?.huntId === stop.huntId &&
      now - lap.heardAt <= MAX_LAP_GAP_MS &&
      (stop.isChanging || stop.lapAt >= lap.lapAt);

    if (!isGoingOn) {
      this.laps.delete(name);
      if (!stop.isChanging && stop.lapAt <= LAP_START_MAX) {
        const { huntId, tier, lapAt } = stop;
        const started = { huntId, tier, lapAt, startedAt: now, heardAt: now };
        this.laps.set(name, { ...started, bestiary: { ...bestiary } });
      }

      return null;
    }

    if (!stop.isChanging) {
      lap.heardAt = now;
      lap.lapAt = stop.lapAt;

      return null;
    }

    this.laps.delete(name);
    const { huntId, tier, startedAt } = lap;
    if (lap.lapAt < stop.lapTotal - LAP_END_SLACK) return null;

    return { huntId, tier, ms: now - startedAt, kills: countRise(lap.bestiary, bestiary) };
  }
}
