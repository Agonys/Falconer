import { checkForUpdate, type UpdateCheckAnswer } from '@main/updates/checkForUpdate';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const TIMEOUT_MS = 3000;

function answerAfter(delayMs: number, answer: UpdateCheckAnswer | null) {
  return () =>
    new Promise<UpdateCheckAnswer | null>((resolve) => setTimeout(() => resolve(answer), delayMs));
}

function failAfter(delayMs: number, error: Error) {
  return () => new Promise<never>((_resolve, reject) => setTimeout(() => reject(error), delayMs));
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('checkForUpdate', () => {
  it('gives the version of a newer release', async () => {
    const outcome = checkForUpdate(
      answerAfter(100, { isUpdateAvailable: true, updateInfo: { version: '0.3.0' } }),
      TIMEOUT_MS,
    );
    await vi.advanceTimersByTimeAsync(100);
    expect(await outcome).toEqual({ kind: 'available', version: '0.3.0' });
  });

  it('is up to date when the latest release is the installed one', async () => {
    const outcome = checkForUpdate(
      answerAfter(100, { isUpdateAvailable: false, updateInfo: { version: '0.2.0' } }),
      TIMEOUT_MS,
    );
    await vi.advanceTimersByTimeAsync(100);
    expect(await outcome).toEqual({ kind: 'up-to-date' });
  });

  describe('when the check takes longer than the limit', () => {
    it('stops waiting at the limit', async () => {
      const outcome = checkForUpdate(answerAfter(TIMEOUT_MS * 10, null), TIMEOUT_MS);
      await vi.advanceTimersByTimeAsync(TIMEOUT_MS);
      expect(await outcome).toEqual({ kind: 'timed-out' });
    });

    it('still handles a failure that comes after the limit', async () => {
      const outcome = checkForUpdate(failAfter(TIMEOUT_MS * 2, new Error('offline')), TIMEOUT_MS);
      await vi.advanceTimersByTimeAsync(TIMEOUT_MS * 2);
      // An unhandled rejection would fail the run here.
      expect(await outcome).toEqual({ kind: 'timed-out' });
    });
  });

  describe('when the check fails', () => {
    it('gives the error instead of throwing', async () => {
      const error = new Error('404');
      const outcome = checkForUpdate(failAfter(100, error), TIMEOUT_MS);
      await vi.advanceTimersByTimeAsync(100);
      expect(await outcome).toEqual({ kind: 'failed', error });
    });

    it('gives the error when the check throws before it starts', async () => {
      const error = new Error('no update config');
      const outcome = await checkForUpdate(() => {
        throw error;
      }, TIMEOUT_MS);
      expect(outcome).toEqual({ kind: 'failed', error });
    });
  });
});
