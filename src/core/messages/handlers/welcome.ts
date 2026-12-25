import { defineHandler } from '@core/messages/defineHandler';
import { createSessionState } from '@core/session/SessionState';
import { isFiniteNumber } from '@core/utils/validators';

/** The first message of an entry: whose session this is. Anything known before was another entry's. */
export const welcome = defineHandler('welcome', (message, state) => {
  if (!isFiniteNumber(message.playerId)) return false;

  // The hunt catalog and unhandled counts aren't the character's: they stay.
  const { huntNames, hunts, unhandledCounts } = state;
  Object.assign(state, createSessionState(), { huntNames, hunts, unhandledCounts });
  state.playerId = message.playerId;
});
