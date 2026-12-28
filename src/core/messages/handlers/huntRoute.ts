import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/**
 * The character's saved hunt route, kept by the server and sent by itself after `authenticate`.
 * `active` is the stop its running route is at; null while it doesn't run.
 */
export const huntRoute = defineHandler('hunt-route', (message, state) => {
  const { stops, active } = message;
  if (!Array.isArray(stops) || (active !== null && !isFiniteNumber(active))) return false;

  const read = stops.flatMap((stop) =>
    isRecord(stop) && isString(stop.huntId) && isFiniteNumber(stop.tier)
      ? [{ huntId: stop.huntId, tier: stop.tier }]
      : [],
  );
  // A stop left out would be dropped from the saved route by the next change.
  if (read.length !== stops.length) return false;

  state.huntRoute = { stops: read, active };
});
