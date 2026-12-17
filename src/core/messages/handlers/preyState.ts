import { defineHandler } from '@core/messages/defineHandler';

/**
 * `prey-state` comes right after `welcome` and says whether the account is premium (`premium`,
 * a boolean); it's the only message found that says. Anything else is ignored.
 */
export const preyState = defineHandler('prey-state', (message, state) => {
  if (typeof message.premium !== 'boolean') return;

  state.isPremium = message.premium;
});
