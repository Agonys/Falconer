import { Logger } from '@renderer/utils/Logger';

/** The depot window's own clicks: at most one message each. */
export const depotClicks = {
  open(slotId: string): void {
    window.falconer
      .invoke('game-views:depot-open', { slotId })
      .catch((error: unknown) => Logger.error('depot not opened', error));
  },

  close(slotId: string): void {
    window.falconer
      .invoke('game-views:depot-close', { slotId })
      .catch((error: unknown) => Logger.error('depot not closed', error));
  },

  sort(slotId: string, categories: string[]): void {
    window.falconer
      .invoke('game-views:depot-sort', { slotId, categories })
      .catch((error: unknown) => Logger.error('depot not sorted', error));
  },
};
