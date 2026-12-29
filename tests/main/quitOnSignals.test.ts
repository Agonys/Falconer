import { Logger } from '@main/logging/Logger';
import { afterEach, describe, expect, it, vi } from 'vitest';

const quit = vi.fn();
const confirmQuit = vi.fn();
vi.mock('electron', () => ({ app: { quit } }));
vi.mock('@main/views/askBeforeClosing', () => ({ confirmQuit }));

const SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'] as const;

afterEach(() => {
  for (const signal of SIGNALS) process.removeAllListeners(signal);
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe('quitOnSignals', () => {
  it.each(SIGNALS)('writes what waits, then quits without asking, on %s', async (signal) => {
    const { quitOnSignals } = await import('@main/quitOnSignals');
    const order: string[] = [];
    quit.mockImplementationOnce(() => order.push('quit'));
    const writeWhatWaits = vi.fn(async () => {
      // A turn of the event loop: a quit that doesn't wait comes first.
      await new Promise((resolve) => setTimeout(resolve, 0));
      order.push('written');
    });
    quitOnSignals(writeWhatWaits);

    process.emit(signal, signal);
    process.emit(signal, signal);

    await vi.waitFor(() => expect(order).toEqual(['written', 'quit']));
    expect(writeWhatWaits).toHaveBeenCalledOnce();
    expect(confirmQuit).toHaveBeenCalledOnce();
  });

  it('quits even when the writing fails', async () => {
    const error = vi.spyOn(Logger, 'error');
    const { quitOnSignals } = await import('@main/quitOnSignals');
    quitOnSignals(() => Promise.reject(new Error('disk full')));

    process.emit('SIGTERM', 'SIGTERM');

    await vi.waitFor(() => expect(quit).toHaveBeenCalledOnce());
    expect(error).toHaveBeenCalled();
  });
});
