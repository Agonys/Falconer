import { vi } from 'vitest';

// The download's promise settles on the next microtask.
export const settle = () => new Promise((resolve) => setTimeout(resolve));

/** A downloader whose download ends when the test says so. */
export function createFakeDownload() {
  let finishDownload: () => void = () => undefined;
  let failDownload: (error: Error) => void = () => undefined;

  return {
    downloader: {
      download: () =>
        new Promise<void>((resolve, reject) => {
          finishDownload = resolve;
          failDownload = reject;
        }),
      install: vi.fn(),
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
