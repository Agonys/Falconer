import type { DepotService } from '@main/game/depot/DepotService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isAccountChestRequest } from './isAccountChestRequest';
import { isSlotRequest } from './isSlotRequest';

type DepotChannel =
  | 'game-views:depot-open'
  | 'game-views:depot-close'
  | 'game-views:depot-sort'
  | 'game-views:account-chest';

function isDepotSortRequest(request: unknown): request is { slotId: string; categories: string[] } {
  const categories = (Object(request) as { categories?: unknown }).categories;

  return (
    isSlotRequest(request) &&
    Array.isArray(categories) &&
    categories.every((category) => typeof category === 'string')
  );
}

export function createDepotHandlers(depot: DepotService): InvokeHandlers<DepotChannel> {
  return {
    'game-views:depot-open': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        depot.open(slotId);

        return undefined;
      },
    },
    'game-views:depot-close': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        depot.close(slotId);

        return undefined;
      },
    },
    'game-views:depot-sort': {
      isValidRequest: isDepotSortRequest,
      handle: ({ slotId, categories }) => {
        depot.sort(slotId, categories);

        return undefined;
      },
    },
    'game-views:account-chest': {
      isValidRequest: isAccountChestRequest,
      handle: ({ slotId, action }) => {
        depot.clickAccountChest(slotId, action);

        return undefined;
      },
    },
  };
}
