import type { ImbuingService } from '@main/game/imbuing/ImbuingService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isImbuingActionRequest } from './isImbuingActionRequest';

export function createImbuingHandlers(
  imbuing: ImbuingService,
): InvokeHandlers<'game-views:imbuing-action'> {
  return {
    'game-views:imbuing-action': {
      isValidRequest: isImbuingActionRequest,
      handle: ({ slotId, action }) => {
        imbuing.act(slotId, action);

        return undefined;
      },
    },
  };
}
