import type { SessionState } from '@core/session/SessionState';
import type { HuntRouteLap, HuntRouteView, LeaderRoute } from '@shared/views/HuntRoute';

type Run = SessionState['huntRouteRun'];

function readLap(run: Run): HuntRouteLap | null {
  const huntId = run?.huntIds[run.current];
  if (!run || !huntId || run.lapAt === null || !run.lapTotal) return null;

  const { lapAt, lapTotal, isChanging, lapStartedAt } = run;

  return { huntId, at: lapAt, total: lapTotal, isChanging, startedAt: lapStartedAt };
}

/** The run a member follows: their own saved route isn't the one walked. */
function readLeaderRoute(run: Run): LeaderRoute | null {
  if (!run?.leaderName) return null;

  const stops = run.huntIds.map((huntId, i) => ({ huntId, tier: run.tiers[i] ?? -1 }));

  return { stops, current: run.current };
}

/** The character's hunt route; null until the game said it, `previous` while nothing changed. */
export function toHuntRouteView(
  { huntRoute, huntRouteRun, isPremium }: SessionState,
  previous: HuntRouteView | null,
): HuntRouteView | null {
  if (!huntRoute) return null;

  const { stops, active } = huntRoute;
  const next = {
    stops,
    activeIndex: active,
    lap: readLap(huntRouteRun),
    leaderName: huntRouteRun?.leaderName ?? null,
    leaderRoute: readLeaderRoute(huntRouteRun),
    isPremium,
  };
  // The saved stops are the same list until the game says another; the rest is read afresh.
  const isSame =
    previous !== null &&
    previous.stops === stops &&
    JSON.stringify(previous) === JSON.stringify(next);

  return isSame ? previous : next;
}
