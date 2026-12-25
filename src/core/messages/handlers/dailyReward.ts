import type { DailyRewardChoice } from '@core/dailyReward/DailyRewardOffer';
import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function isChoice(value: unknown): value is DailyRewardChoice {
  return (
    isRecord(value) &&
    isFiniteNumber(value.itemId) &&
    isString(value.name) &&
    typeof value.recommended === 'boolean'
  );
}

/** Comes after `welcome` on every entry into the game, until the day's reward is claimed. */
export const dailyRewardOffer = defineHandler('daily-reward-offer', (message, state) => {
  const { choices } = message;
  if (!Array.isArray(choices) || choices.length === 0 || !choices.every(isChoice)) return false;

  state.dailyReward = {
    choices: choices.map(({ itemId, name, recommended }) => ({ itemId, name, recommended })),
    claimSentAt: null,
  };
});

export const dailyRewardClaimed = defineHandler('daily-reward-claimed', (message, state) => {
  if (!isFiniteNumber(message.itemId)) return false;

  state.dailyReward = null;
});
