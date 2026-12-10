import type { InvokeHandler } from '@main/ipc/InvokeHandler';
import type { Stores } from '@main/stores/createStores';
import { isWorkspacePreferences } from '@main/stores/isWorkspacePreferences';

interface WorkspaceHandlers {
  'workspace:load': InvokeHandler<'workspace:load'>;
  'workspace:save': InvokeHandler<'workspace:save'>;
}

export function createWorkspaceHandlers(stores: Stores): WorkspaceHandlers {
  return {
    'workspace:load': {
      isValidRequest: (request): request is null => request === null,
      handle: () => stores.workspace.load(),
    },
    'workspace:save': {
      isValidRequest: isWorkspacePreferences,
      handle: (preferences) => {
        stores.workspace.save(preferences);

        return undefined;
      },
    },
  };
}
