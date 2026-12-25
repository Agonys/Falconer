import { defineHandler } from '@core/messages/defineHandler';
import { isHunting } from '@core/prey/isHunting';
import { readPrey } from '@core/prey/readPrey';
import { isFiniteNumber } from '@core/utils/validators';

/**
 * `prey-state` comes right after `welcome`, after every prey action, and each minute while a prey
 * is used up on a hunt. It holds the prey slots and whether the account is premium (`premium`;
 * the only message found that says).
 */
export const preyState = defineHandler('prey-state', (message, state) => {
  if (typeof message.premium === 'boolean') state.isPremium = message.premium;
  state.premiumEndsAt = isFiniteNumber(message.premiumEndsAt) ? message.premiumEndsAt : null;

  const prey = readPrey(message);
  if (!prey) return false;

  state.prey = {
    ...prey,
    countingSince: isHunting(state.scenarioId) ? Date.now() : null,
    revision: (state.prey?.revision ?? 0) + 1,
  };
});

/** `prey-result`: whether the game did what a pick or a new list asked. */
export const preyResult = defineHandler('prey-result', (message, state) => {
  const { slot, ok } = message;
  if (!isFiniteNumber(slot) || typeof ok !== 'boolean') return false;

  state.preyResult = { slot, ok, count: (state.preyResult?.count ?? 0) + 1 };
});
