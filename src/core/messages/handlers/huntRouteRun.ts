import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/**
 * The hunt route being run, sent by itself: after `authenticate`, and as the run moves on. `run`
 * is null without one. Only the hunts and which one is on are kept.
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

  state.huntRouteRun = { huntIds, current: run.current };
});
