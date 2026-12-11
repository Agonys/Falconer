import { defineHandler } from '@core/messages/defineHandler';
import { createPlayer } from '@core/session/SessionState';
import { isFiniteNumber } from '@core/utils/validators';

/** The first message of an entry: whose session this is. Anything known before was another entry's. */
export const welcome = defineHandler('welcome', (message, state) => {
  if (!isFiniteNumber(message.playerId)) return;

  state.playerId = message.playerId;
  state.player = createPlayer();
});
