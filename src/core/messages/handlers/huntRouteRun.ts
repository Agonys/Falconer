import { defineHandler } from '@core/messages/defineHandler';
import type { SessionState } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/** A lap is timed from its start only: the walk's first reports say 0 to this. */
const LAP_START_MAX = 2;

type Run = NonNullable<SessionState['huntRouteRun']>;

/** The same lap going on keeps its start; a new one has one only if it's heard from the start. */
function readLapStart(
  previous: Run | null,
  { current, huntIds, lapAt, isChanging }: Omit<Run, 'lapStartedAt'>,
): number | null {
  const isSameLap =
    previous !== null &&
    previous.current === current &&
    previous.huntIds[current] === huntIds[current] &&
    previous.lapAt !== null &&
    lapAt !== null &&
    (isChanging || lapAt >= previous.lapAt);
  if (isSameLap) return previous.lapStartedAt;

  return !isChanging && lapAt !== null && lapAt <= LAP_START_MAX ? Date.now() : null;
}

/**
 * The hunt route being run, sent by itself: after `authenticate`, and as the run moves on. `run`
 * is null without one. Kept: the hunts and their difficulties, which one is on, how far into the
 * lap it is (`lapAt`) and since when, whether the lap is over (`changing`) and whose route it is
 * (`leader`, said to the party members following it).
 */
export const huntRouteRun = defineHandler('hunt-route-run', (message, state) => {
  const { run } = message;
  if (run === null) {
    state.huntRouteRun = null;

    return;
  }
  if (!isRecord(run) || !Array.isArray(run.stops) || !isFiniteNumber(run.current)) return false;

  const huntIds = run.stops.map((stop) => (isRecord(stop) ? stop.huntId : null));
  if (!huntIds.every(isString)) return false;

  const tiers = run.stops.map((stop) =>
    isRecord(stop) && isFiniteNumber(stop.tier) ? stop.tier : null,
  );
  const read = {
    huntIds,
    tiers,
    current: run.current,
    leaderName: isString(run.leader) ? run.leader : null,
    tier: tiers[run.current] ?? null,
    lapAt: isFiniteNumber(run.lapAt) ? run.lapAt : null,
    lapTotal: isFiniteNumber(run.lapTotal) ? run.lapTotal : null,
    isChanging: run.changing === true,
  };
  state.huntRouteRun = { ...read, lapStartedAt: readLapStart(state.huntRouteRun, read) };
});
