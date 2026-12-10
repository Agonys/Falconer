import type { InvokeHandler } from '@main/ipc/InvokeHandler';

export const pingHandler: InvokeHandler<'app:ping'> = {
  isValidRequest: (request): request is { sentAtMs: number } =>
    typeof request === 'object' &&
    request !== null &&
    typeof (request as { sentAtMs?: unknown }).sentAtMs === 'number',

  handle: ({ sentAtMs }) => ({ sentAtMs, answeredAtMs: Date.now() }),
};
