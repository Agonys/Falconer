import type { ActionBarService } from '@main/game/actionBar/ActionBarService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isActionBarEditRequest } from './isActionBarEditRequest';
import { isActionBarOrderRequest } from './isActionBarOrderRequest';
import { isActionSetRequest } from './isActionSetRequest';
import { isSlotRequest } from './isSlotRequest';

type ActionBarChannel =
  | 'game-views:action-bar-view'
  | 'game-views:action-catalog'
  | 'game-views:action-bar-edit'
  | 'game-views:action-bar-order'
  | 'game-views:action-set';

export function createActionBarHandlers(
  actionBar: ActionBarService,
): InvokeHandlers<ActionBarChannel> {
  return {
    'game-views:action-bar-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => actionBar.viewOf(slotId),
    },
    'game-views:action-catalog': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => actionBar.catalogOf(slotId),
    },
    'game-views:action-bar-edit': {
      isValidRequest: isActionBarEditRequest,
      handle: ({ slotId, edit }) => {
        actionBar.edit(slotId, edit);

        return undefined;
      },
    },
    'game-views:action-bar-order': {
      isValidRequest: isActionBarOrderRequest,
      handle: ({ slotId, order }) => actionBar.saveOrder(slotId, order),
    },
    'game-views:action-set': {
      isValidRequest: isActionSetRequest,
      handle: ({ slotId, click }) => {
        actionBar.clickSet(slotId, click);

        return undefined;
      },
    },
  };
}
