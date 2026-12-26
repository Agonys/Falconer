import { Logger } from '@renderer/utils/Logger';
import type { HuntAction, HuntEntryAnswer } from '@shared/views/HuntEntry';

/** The player's clicks about the hunt about to start. */
export const huntEntryClicks = {
  act(slotId: string, huntId: string, tier: number, action: HuntAction): void {
    window.falconer
      .invoke('game-views:hunt-action', { slotId, huntId, tier, action })
      .catch((error: unknown) => Logger.error('hunt button not sent', error));
  },

  answer(slotId: string, answer: HuntEntryAnswer): void {
    window.falconer
      .invoke('game-views:hunt-entry-answer', { slotId, answer })
      .catch((error: unknown) => Logger.error('hunt notice not answered', error));
  },
};
