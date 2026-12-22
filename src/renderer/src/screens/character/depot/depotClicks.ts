import { Logger } from '@renderer/utils/Logger';
import type { AccountChestAction } from '@shared/views/AccountChestAction';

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

  accountChest(slotId: string, action: AccountChestAction): void {
    window.falconer
      .invoke('game-views:account-chest', { slotId, action })
      .catch((error: unknown) => Logger.error('account chest click not sent', error));
  },
};
