import type { DailyRewardService } from '@main/game/dailyReward/DailyRewardService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isIndex } from './isIndex';
import { isSlotRequest } from './isSlotRequest';

type DailyRewardChannel = 'game-views:daily-reward-view' | 'game-views:claim-daily-reward';

function isClaimRequest(request: unknown): request is { slotId: string; itemId: number } {
  return isSlotRequest(request) && isIndex((Object(request) as { itemId?: unknown }).itemId);
}

export function createDailyRewardHandlers(
  dailyReward: DailyRewardService,
): InvokeHandlers<DailyRewardChannel> {
  return {
    'game-views:daily-reward-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => dailyReward.viewOf(slotId),
    },
    'game-views:claim-daily-reward': {
      isValidRequest: isClaimRequest,
      handle: ({ slotId, itemId }) => dailyReward.claim(slotId, itemId),
    },
  };
}
