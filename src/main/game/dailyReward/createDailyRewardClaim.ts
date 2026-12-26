import type { DailyRewardOffer } from '@core/dailyReward/DailyRewardOffer';
import type { GameMessage } from '@core/protocol/messageTypes';
import { CLAIM_WAIT_MS } from '@shared/views/DailyReward';

/**
 * One `claim-daily-reward` for a choice the game offered; null without the offer, for anything it
 * didn't offer, or while a claim sent a moment ago may still be answered.
 */
export function createDailyRewardClaim(
  offer: DailyRewardOffer | null,
  itemId: number,
  now: number,
): GameMessage | null {
  if (!offer?.choices.some((choice) => choice.itemId === itemId)) return null;
  if (offer.claimSentAt !== null && now - offer.claimSentAt < CLAIM_WAIT_MS) return null;

  return { type: 'claim-daily-reward', itemId };
}
