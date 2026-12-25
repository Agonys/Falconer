import { defineHandler } from '@core/messages/defineHandler';

/**
 * `twitch-state`: the account's Twitch link and its broadcast agreement. The game answers
 * `twitch-open` with it; on our own socket it doesn't come unasked.
 */
export const twitchState = defineHandler('twitch-state', (message, state) => {
  const { available, linked, broadcast } = message;
  if (typeof linked !== 'boolean') return false;

  state.twitch =
    available === false ? null : { isLinked: linked, isBroadcasting: broadcast === true };
});
