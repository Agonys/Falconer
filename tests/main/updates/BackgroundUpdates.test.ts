import { BackgroundUpdates } from '@main/updates/BackgroundUpdates';
import type { UpdateCheckOutcome } from '@main/updates/checkForUpdate';
import { afterEach, describe, expect, it, vi } from 'vitest';

const AVAILABLE: UpdateCheckOutcome = { kind: 'available', version: '0.3.0' };

function createUpdates(outcome: UpdateCheckOutcome = AVAILABLE) {
  let finishDownload: () => void = () => undefined;
  let failDownload: (error: Error) => void = () => undefined;
  const updater = {
    check: vi.fn(() => Promise.resolve(outcome)),
    download: () =>
      new Promise<void>((resolve, reject) => {
        finishDownload = resolve;
        failDownload = reject;
      }),
    install: vi.fn(),
  };
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const updates = new BackgroundUpdates(updater, vi.fn(), logger);

  // The download's promise settles on the next microtask.
  const settle = () => new Promise((resolve) => setTimeout(resolve));

  return {
    updates,
    updater,
    /** Until the found version is downloading. */
    startCheck: () => {
      void updates.check();

      return settle();
    },
    finish: () => {
      finishDownload();

      return settle();
    },
    fail: (error: Error) => {
      failDownload(error);

      return settle();
    },
  };
}

describe('BackgroundUpdates', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('downloads a found version and installs it once it is ready', async () => {
    const { updates, updater, startCheck, finish } = createUpdates();
    await startCheck();
    await finish();
    updates.install();

    expect(updates.currentStatus).toEqual({ kind: 'ready', version: '0.3.0' });
    expect(updater.install).toHaveBeenCalledOnce();
  });

  it('ignores a restart while the download is still running', async () => {
    const { updates, updater, startCheck } = createUpdates();
    await startCheck();
    updates.install();
    expect(updater.install).not.toHaveBeenCalled();
  });

  it("doesn't check while a download runs", async () => {
    const { updates, updater } = createUpdates();
    void updates.download('0.3.0');
    await updates.check();
    expect(updater.check).not.toHaveBeenCalled();
  });

  it("doesn't start a second check while one is still running", async () => {
    const { updates, updater } = createUpdates({ kind: 'up-to-date' });
    await Promise.all([updates.check(), updates.check()]);
    expect(updater.check).toHaveBeenCalledOnce();
  });

  it('checks again after a failed download', async () => {
    const { updates, updater, startCheck, fail } = createUpdates();
    await startCheck();
    await fail(new Error('connection reset'));
    await startCheck();

    expect(updates.currentStatus).toEqual({ kind: 'downloading', version: '0.3.0', percent: 0 });
    expect(updater.check).toHaveBeenCalledTimes(2);
  });

  it('first checks a whole interval after the app opens', () => {
    vi.useFakeTimers();
    const { updates, updater } = createUpdates({ kind: 'up-to-date' });
    updates.checkEvery(1000);
    vi.advanceTimersByTime(999);
    const checksBefore = updater.check.mock.calls.length;
    vi.advanceTimersByTime(1);

    expect(checksBefore).toBe(0);
    expect(updater.check).toHaveBeenCalledOnce();
  });
});
