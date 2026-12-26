import type { BestiaryService } from '@main/game/bestiary/BestiaryService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isSlotRequest } from './isSlotRequest';

type BestiaryChannel =
  | 'game-views:bosstiary-open'
  | 'game-views:boss-default'
  | 'game-views:bestiary-unlock';

function isBossDefaultRequest(
  request: unknown,
): request is { slotId: string; bossId: string; stars: number } {
  const { bossId, stars } = Object(request) as { bossId?: unknown; stars?: unknown };

  return isSlotRequest(request) && typeof bossId === 'string' && Number.isInteger(stars);
}

function isBestiaryUnlockRequest(
  request: unknown,
): request is { slotId: string; monsterId: string } {
  const { monsterId } = Object(request) as { monsterId?: unknown };

  return isSlotRequest(request) && typeof monsterId === 'string';
}

export function createBestiaryHandlers(bestiary: BestiaryService): InvokeHandlers<BestiaryChannel> {
  return {
    'game-views:bosstiary-open': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        bestiary.openBosstiary(slotId);

        return undefined;
      },
    },
    'game-views:boss-default': {
      isValidRequest: isBossDefaultRequest,
      handle: ({ slotId, bossId, stars }) => {
        bestiary.setBossDefault(slotId, bossId, stars);

        return undefined;
      },
    },
    'game-views:bestiary-unlock': {
      isValidRequest: isBestiaryUnlockRequest,
      handle: ({ slotId, monsterId }) => bestiary.unlockStage(slotId, monsterId),
    },
  };
}
