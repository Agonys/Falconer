import type { PreyService } from '@main/game/prey/PreyService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isIndex } from './isIndex';
import { isSlotRequest } from './isSlotRequest';

type PreyChannel = 'game-views:prey-view' | 'game-views:prey-pick' | 'game-views:prey-reroll';

function isPreySlotRequest(request: unknown): request is { slotId: string; slot: number } {
  return isSlotRequest(request) && isIndex((Object(request) as { slot?: unknown }).slot);
}

function isPreyPickRequest(
  request: unknown,
): request is { slotId: string; slot: number; index: number } {
  return isPreySlotRequest(request) && isIndex((Object(request) as { index?: unknown }).index);
}

export function createPreyHandlers(prey: PreyService): InvokeHandlers<PreyChannel> {
  return {
    'game-views:prey-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => prey.viewOf(slotId),
    },
    'game-views:prey-pick': {
      isValidRequest: isPreyPickRequest,
      handle: ({ slotId, slot, index }) => {
        prey.pick(slotId, slot, index);

        return undefined;
      },
    },
    'game-views:prey-reroll': {
      isValidRequest: isPreySlotRequest,
      handle: ({ slotId, slot }) => {
        prey.rerollList(slotId, slot);

        return undefined;
      },
    },
  };
}
