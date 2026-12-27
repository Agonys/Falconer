import { ANSWER_WAIT_MS, marketRequests } from '@renderer/stores/marketRequests.svelte';
import { ownConnections } from '@renderer/stores/ownConnections.svelte';
import { ownViews } from '@renderer/stores/ownViews.svelte';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const invoke = vi.fn(async (..._args: unknown[]): Promise<unknown> => undefined);
vi.stubGlobal('window', { falconer: { invoke } });

function setState(slotId: string, state: string): void {
  ownConnections.show({ slotId, state } as OwnConnectionStatus);
}

const HISTORY = { type: 'history' } as const;

marketRequests.follow();

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  invoke.mockClear();
});

describe('marketRequests', () => {
  test('sends nothing while the character is not in the game', () => {
    setState('away', 'connecting');
    marketRequests.ask('away', HISTORY);
    marketRequests.send('away', HISTORY);

    expect(invoke).not.toHaveBeenCalled();
  });

  test('asks once, however often the screen lacks it, and again only by a click', () => {
    setState('once', 'in-game');
    marketRequests.ask('once', HISTORY);
    marketRequests.ask('once', HISTORY);
    vi.advanceTimersByTime(ANSWER_WAIT_MS);
    marketRequests.ask('once', HISTORY);

    expect(invoke).toHaveBeenCalledTimes(1);
    expect(marketRequests.stateOf('once', HISTORY)).toBe('unanswered');

    marketRequests.send('once', HISTORY);

    expect(invoke).toHaveBeenCalledTimes(2);
    expect(marketRequests.stateOf('once', HISTORY)).toBe('waiting');
  });

  test('asks another item while the one before is on its way', () => {
    setState('items', 'in-game');
    marketRequests.ask('items', { type: 'browse', itemId: null });
    marketRequests.ask('items', { type: 'browse', itemId: 7 });

    expect(invoke).toHaveBeenCalledTimes(2);
  });

  test('asks anew after the connection left the game', () => {
    setState('again', 'in-game');
    marketRequests.ask('again', HISTORY);
    setState('again', 'closed');
    setState('again', 'in-game');
    marketRequests.ask('again', HISTORY);

    expect(invoke).toHaveBeenCalledTimes(2);
  });

  test('forgets a request its answer came for', async () => {
    setState('told', 'in-game');
    marketRequests.ask('told', HISTORY);
    invoke.mockResolvedValueOnce({ history: [] });
    ownViews.load('told', 'market');
    await vi.advanceTimersByTimeAsync(ANSWER_WAIT_MS);

    expect(marketRequests.stateOf('told', HISTORY)).toBeNull();
  });
});
