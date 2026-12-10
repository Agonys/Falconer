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

function createFakeLogger() {
  return { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
}

function createListener(handler: InvokeHandler<'app:ping'>, logger = createFakeLogger()) {
  return createInvokeListener('app:ping', handler, (sender) => sender.id === APP_WINDOW.id, logger);
}

describe('createInvokeListener', () => {
  it('answers a valid request from the app window', async () => {
    const listener = createListener(createPingHandler());
    const response = await listener({ sender: APP_WINDOW }, { sentAtMs: 10 });
    expect(response).toEqual({ sentAtMs: 10, answeredAtMs: 20 });
  });

  describe('refuses, without running the handler, and logs a warning for', () => {
    it('a request from any other web content', async () => {
      const handler = createPingHandler();
      const logger = createFakeLogger();
      const listener = createListener(handler, logger);

      await expect(listener({ sender: GAME_PAGE }, { sentAtMs: 10 })).rejects.toThrow(
        'app:ping: not from the app window',
      );
      expect(handler.handle).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledOnce();
    });

    it('a request that does not match the channel', async () => {
      const handler = createPingHandler();
      const logger = createFakeLogger();
      const listener = createListener(handler, logger);

      await expect(listener({ sender: APP_WINDOW }, { sentAtMs: 'soon' })).rejects.toThrow(
        'app:ping: invalid request',
      );
      expect(handler.handle).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledOnce();
    });
  });

  it('logs a failing handler as an error and still rejects the window', async () => {
    const handler = createPingHandler();
    vi.mocked(handler.handle).mockImplementation(() => {
      throw new Error('disk full');
    });
    const logger = createFakeLogger();
    const listener = createListener(handler, logger);

    await expect(listener({ sender: APP_WINDOW }, { sentAtMs: 10 })).rejects.toThrow('disk full');
    expect(logger.error).toHaveBeenCalledWith('app:ping: failed', expect.any(Error));
  });
});
