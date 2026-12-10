import { UpdateOffer } from '@main/updates/UpdateOffer';
import { describe, expect, it, vi } from 'vitest';

function createOffer() {
  let finishDownload: () => void = () => undefined;
  let failDownload: (error: Error) => void = () => undefined;
  const downloader = {
    download: () =>
      new Promise<void>((resolve, reject) => {
        finishDownload = resolve;
        failDownload = reject;
      }),
    install: vi.fn(),
  };
  const actions = { showState: vi.fn(), openApp: vi.fn() };
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const offer = new UpdateOffer('0.3.0', downloader, actions, logger);
  offer.start();

  // The download's promise settles on the next microtask.
  const settle = () => new Promise((resolve) => setTimeout(resolve));

  return {
    offer,
    downloader,
    actions,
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

describe('UpdateOffer', () => {
  describe('install', () => {
    it('is ignored while the download is still running', () => {
      const { offer, downloader } = createOffer();
      offer.install();
      expect(downloader.install).not.toHaveBeenCalled();
    });

    it('installs once the download has finished', async () => {
      const { offer, downloader, finish } = createOffer();
      await finish();
      offer.install();
      expect(downloader.install).toHaveBeenCalledOnce();
    });
  });

  describe('when the download fails', () => {
    it('opens the app', async () => {
      const { actions, fail } = createOffer();
      await fail(new Error('connection reset'));
      expect(actions.openApp).toHaveBeenCalledOnce();
    });

    it('opens the app only once after Later', async () => {
      const { offer, actions, fail } = createOffer();
      offer.later();
      await fail(new Error('connection reset'));
      expect(actions.openApp).toHaveBeenCalledOnce();
    });
  });

  describe('showProgress', () => {
    it('shows a change only when the whole percent changes', () => {
      const { offer, actions } = createOffer();
      actions.showState.mockClear();
      offer.showProgress(10.2);
      offer.showProgress(10.9);
      offer.showProgress(11.1);
      expect(actions.showState.mock.calls).toEqual([
        [{ kind: 'downloading', version: '0.3.0', percent: 10 }],
        [{ kind: 'downloading', version: '0.3.0', percent: 11 }],
      ]);
    });

    it('stays ready when progress comes in after the download finished', async () => {
      const { offer, finish } = createOffer();
      await finish();
      offer.showProgress(99.5);
      expect(offer.currentState).toEqual({ kind: 'ready', version: '0.3.0' });
    });
  });
});
