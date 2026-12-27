import type { HuntKillRates } from '@shared/views/HuntKillRates';
import type { HuntRouteStop } from '@shared/views/HuntRoute';
import type { HuntSummary } from '@shared/views/HuntSummary';

export interface RouteStopTime {
  huntId: string;
  name: string;
  /** undefined: a hunt the list lacks. */
  hunt: HuntSummary | undefined;
  /** One lap of it, measured on its difficulty; null: none measured. */
  lapMs: number | null;
  /** `lapMs` out of the round, from 0 to 1; null while any stop's lap is unknown. */
  share: number | null;
}

export interface RouteTimes {
  stops: RouteStopTime[];
  /** A lap of every stop; null while one is unknown. */
  roundMs: number | null;
}

function readLapMs({ huntId, tier }: HuntRouteStop, rates: HuntKillRates): number | null {
  const laps = rates[huntId]?.laps;
  if (!laps || laps.count <= 0 || (laps.tier !== null && laps.tier !== tier)) return null;

  return laps.ms / laps.count;
}

/** How long a lap of each of the route's hunts takes, in the route's order. */
export function listRouteTimes(
  stops: HuntRouteStop[],
  hunts: HuntSummary[],
  rates: HuntKillRates,
): RouteTimes {
  const times = stops.map((stop) => {
    const hunt = hunts.find(({ id }) => id === stop.huntId);

    return {
      huntId: stop.huntId,
      name: hunt?.name ?? stop.huntId,
      hunt,
      lapMs: readLapMs(stop, rates),
    };
  });
  const known = times.flatMap(({ lapMs }) => lapMs ?? []);
  const isWhole = times.length > 0 && known.length === times.length;
  const roundMs = isWhole ? known.reduce((sum, lapMs) => sum + lapMs, 0) : null;

  return {
    stops: times.map((time) => ({
      ...time,
      share: roundMs && time.lapMs !== null ? time.lapMs / roundMs : null,
    })),
    roundMs,
  };
}
