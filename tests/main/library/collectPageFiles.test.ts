import type { DevToolsClient } from '@main/game/attachDevTools';
import { collectPageFiles } from '@main/library/collectPageFiles';
import { describe, expect, it } from 'vitest';

describe('collectPageFiles', () => {
  it("keeps the body of the library's files the page finished loading, nothing else", async () => {
    let emit: (method: string, params: Record<string, unknown>) => void = () => undefined;
    const devTools: DevToolsClient = {
      listen: (listener) => {
        emit = listener;
      },
      send: async (method, params) => {
        expect(method).toBe('Network.getResponseBody');

        return {
          body: Buffer.from(`body of ${params?.requestId}`).toString('base64'),
          base64Encoded: true,
        };
      },
    };
    const kept: string[] = [];
    collectPageFiles(
      devTools,
      'test',
      (url) => (url.endsWith('.gif') ? `spells/${url.split('/').pop()}` : null),
      (path, bytes) => kept.push(`${path}: ${Buffer.from(bytes).toString()}`),
    );

    emit('Network.responseReceived', {
      requestId: '1',
      response: { url: 'https://x/a.gif', status: 200 },
    });
    emit('Network.responseReceived', {
      requestId: '2',
      response: { url: 'https://x/a.js', status: 200 },
    });
    emit('Network.responseReceived', {
      requestId: '3',
      response: { url: 'https://x/b.gif', status: 404 },
    });
    emit('Network.responseReceived', {
      requestId: '4',
      response: { url: 'https://x/c.gif', status: 200 },
    });
    emit('Network.loadingFailed', { requestId: '4' });
    for (const requestId of ['1', '2', '3', '4']) emit('Network.loadingFinished', { requestId });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(kept).toEqual(['spells/a.gif: body of 1']);
  });
});
