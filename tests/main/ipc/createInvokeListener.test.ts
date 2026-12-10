import { createInvokeListener } from '@main/ipc/createInvokeListener';
import type { InvokeHandler } from '@main/ipc/InvokeHandler';
import type { WebContents } from 'electron';
import { describe, expect, it, vi } from 'vitest';

const APP_WINDOW = { id: 1 } as WebContents;
const GAME_PAGE = { id: 2 } as WebContents;

function createPingHandler(): InvokeHandler<'app:ping'> {
  return {
    isValidRequest: (request): request is { sentAtMs: number } =>
      typeof (request as { sentAtMs?: unknown }).sentAtMs === 'number',
    handle: vi.fn(({ sentAtMs }) => ({ sentAtMs, answeredAtMs: 20 })),
  };
}

function createListener(handler: InvokeHandler<'app:ping'>) {
  return createInvokeListener('app:ping', handler, (sender) => sender.id === APP_WINDOW.id);
}

describe('createInvokeListener', () => {
  it('answers a valid request from the app window', async () => {
    const listener = createListener(createPingHandler());
    const response = await listener({ sender: APP_WINDOW }, { sentAtMs: 10 });
    expect(response).toEqual({ sentAtMs: 10, answeredAtMs: 20 });
  });

  describe('refuses, without running the handler,', () => {
    it('a request from any other web content', async () => {
      const handler = createPingHandler();
      const listener = createListener(handler);

      await expect(listener({ sender: GAME_PAGE }, { sentAtMs: 10 })).rejects.toThrow(
        'app:ping: not from the app window',
      );
      expect(handler.handle).not.toHaveBeenCalled();
    });

    it('a request that does not match the channel', async () => {
      const handler = createPingHandler();
      const listener = createListener(handler);

      await expect(listener({ sender: APP_WINDOW }, { sentAtMs: 'soon' })).rejects.toThrow(
        'app:ping: invalid request',
      );
      expect(handler.handle).not.toHaveBeenCalled();
    });
  });
});
