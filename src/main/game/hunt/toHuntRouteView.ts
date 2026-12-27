import type { SessionState } from '@core/session/SessionState';
import type { HuntRouteLap, HuntRouteView } from '@shared/views/HuntRoute';

function readLap(run: SessionState['huntRouteRun']): HuntRouteLap | null {
  const huntId = run?.huntIds[run.current];
  if (!run || !huntId || run.lapAt === null || !run.lapTotal) return null;

  return { huntId, at: run.lapAt, total: run.lapTotal, isChanging: run.isChanging };
}

function isSameLap(one: HuntRouteLap | null, other: HuntRouteLap | null): boolean {
  if (!one || !other) return one === other;

  return (
    one.huntId === other.huntId &&
    one.at === other.at &&
    one.total === other.total &&
    one.isChanging === other.isChanging
  );
}

/** The character's hunt route; null until the game said it, `previous` while nothing changed. */
export function toHuntRouteView(
  { huntRoute, huntRouteRun, isPremium }: SessionState,
  previous: HuntRouteView | null,
): HuntRouteView | null {
  if (!huntRoute) return null;

  const { stops, active } = huntRoute;
  const leaderName = huntRouteRun?.leaderName ?? null;
  const lap = readLap(huntRouteRun);
  const isSame =
    previous !== null &&
    previous.stops === stops &&
    previous.activeIndex === active &&
    isSameLap(previous.lap, lap) &&
    previous.leaderName === leaderName &&
    previous.isPremium === isPremium;

  return isSame ? previous : { stops, activeIndex: active, lap, leaderName, isPremium };
}
