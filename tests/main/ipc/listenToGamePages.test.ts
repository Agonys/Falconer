import { SAVE_WINDOW_SPOT_CHANNEL } from '@shared/ipc/gamePageChannels';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const ipcListeners = vi.hoisted(
  () => new Map<string, (event: unknown, request: unknown) => void>(),
);

vi.mock('electron', () => ({
  ipcMain: {
    on: (channel: string, listener: (event: unknown, request: unknown) => void) =>
      ipcListeners.set(channel, listener),
    removeListener: (channel: string) => ipcListeners.delete(channel),
  },
}));

const { listenToGamePages } = await import('@main/ipc/listenToGamePages');

const SAVE = {
  name: 'party-window',
  spot: { x: { edge: 'end', offsetPx: 12 }, y: { edge: 'start', offsetPx: 0 } },
};
const GAME_PAGE_ID = 7;

function startListening() {
  const onWindowSpot = vi.fn();
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  listenToGamePages((pageId) => pageId === GAME_PAGE_ID, onWindowSpot, logger);
  const send = (senderId: number, request: unknown): void =>
    ipcListeners.get(SAVE_WINDOW_SPOT_CHANNEL)?.({ sender: { id: senderId } }, request);

  return { send, onWindowSpot, logger };
}

beforeEach(() => ipcListeners.clear());

describe('listenToGamePages', () => {
  it('passes on a valid spot from a game view', () => {
    const { send, onWindowSpot } = startListening();
    send(GAME_PAGE_ID, SAVE);

    expect(onWindowSpot).toHaveBeenCalledWith(SAVE);
  });

  it('refuses a message from a page that isn’t a game view', () => {
    const { send, onWindowSpot, logger } = startListening();
    send(GAME_PAGE_ID + 1, SAVE);

    expect(onWindowSpot).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledOnce();
  });

  it('refuses an invalid spot', () => {
    const { send, onWindowSpot, logger } = startListening();
    send(GAME_PAGE_ID, { name: 'party-window', spot: null });

    expect(onWindowSpot).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledOnce();
  });
});
