import type { InvokeHandlers, UpdateWindowChannel } from '@main/ipc/createInvokeHandlers';
import type { UpdateWindowState } from '@shared/updates/UpdateWindowState';

export interface UpdateWindowControls {
  getState(): UpdateWindowState;
  later(): void;
  install(): void;
}

const isNull = (request: unknown): request is null => request === null;

export function createUpdateWindowHandlers(
  controls: UpdateWindowControls,
): InvokeHandlers<UpdateWindowChannel> {
  return {
    'update:state': { isValidRequest: isNull, handle: () => controls.getState() },
    'update:later': {
      isValidRequest: isNull,
      handle: () => {
        controls.later();

        return undefined;
      },
    },
    'update:install': {
      isValidRequest: isNull,
      handle: () => {
        controls.install();

        return undefined;
      },
    },
  };
}
