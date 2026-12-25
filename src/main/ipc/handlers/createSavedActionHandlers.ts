import type { InvokeHandler } from '@main/ipc/InvokeHandler';
import { isActionChange } from '@main/savedActions/isActionChange';
import type { SavedActions } from '@main/savedActions/SavedActions';
import type { ActionChange } from '@shared/views/ActionBar';

interface SavedActionHandlers {
  'shell:saved-actions': InvokeHandler<'shell:saved-actions'>;
  'shell:save-action': InvokeHandler<'shell:save-action'>;
  'shell:remove-saved-action': InvokeHandler<'shell:remove-saved-action'>;
}

function isSaveRequest(request: unknown): request is { change: ActionChange } {
  return isActionChange(Object(request).change);
}

function isRemoveRequest(request: unknown): request is { key: string } {
  return typeof Object(request).key === 'string';
}

/** The skill window's saved actions: kept here, never sent to the game. */
export function createSavedActionHandlers(savedActions: SavedActions): SavedActionHandlers {
  return {
    'shell:saved-actions': {
      isValidRequest: (request): request is null => request === null,
      handle: () => savedActions.list(),
    },
    'shell:save-action': {
      isValidRequest: isSaveRequest,
      handle: ({ change }) => savedActions.add(change),
    },
    'shell:remove-saved-action': {
      isValidRequest: isRemoveRequest,
      handle: ({ key }) => savedActions.remove(key),
    },
  };
}
