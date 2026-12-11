import type { InvokeHandler } from '@main/ipc/InvokeHandler';
import type { AppUpdateStatus } from '@shared/updates/AppUpdateStatus';

export interface AppUpdateControls {
  getStatus(): AppUpdateStatus;
  /** Asks the player to confirm, then installs; the request doesn't wait for the answer. */
  restartToUpdate(): void;
}

interface AppUpdateHandlers {
  'app:update-status': InvokeHandler<'app:update-status'>;
  'app:restart-to-update': InvokeHandler<'app:restart-to-update'>;
}

const isNull = (request: unknown): request is null => request === null;

export function createAppUpdateHandlers(controls: AppUpdateControls): AppUpdateHandlers {
  return {
    'app:update-status': { isValidRequest: isNull, handle: () => controls.getStatus() },
    'app:restart-to-update': {
      isValidRequest: isNull,
      handle: () => {
        controls.restartToUpdate();

        return undefined;
      },
    },
  };
}
