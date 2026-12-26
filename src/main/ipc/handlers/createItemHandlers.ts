import type { ItemService } from '@main/game/inventory/ItemService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isItemClickRequest } from './isItemClickRequest';
import { isSlotRequest } from './isSlotRequest';

type ItemChannel = 'game-views:item-click' | 'game-views:leave-training';

export function createItemHandlers(items: ItemService): InvokeHandlers<ItemChannel> {
  return {
    'game-views:item-click': {
      isValidRequest: isItemClickRequest,
      handle: ({ slotId, target, action }) => {
        items.click(slotId, target, action);

        return undefined;
      },
    },
    'game-views:leave-training': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        items.leaveTraining(slotId);

        return undefined;
      },
    },
  };
}
