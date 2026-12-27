import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/**
 * The hunt route being run, sent by itself: after `authenticate`, and as the run moves on. `run`
 * is null without one. Kept: the hunts, which one is on, its
 * difficulty, how far into the lap it is (`lapAt`), whether the lap is over (`changing`) and
 * whose route it is (`leader`, said to the party members following it).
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

  const leaderName = isString(run.leader) ? run.leader : null;
  const stop = run.stops[run.current];
  state.huntRouteRun = {
    huntIds,
    current: run.current,
    leaderName,
    tier: isRecord(stop) && isFiniteNumber(stop.tier) ? stop.tier : null,
    lapAt: isFiniteNumber(run.lapAt) ? run.lapAt : null,
    lapTotal: isFiniteNumber(run.lapTotal) ? run.lapTotal : null,
    isChanging: run.changing === true,
  };
});
