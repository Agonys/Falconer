import { Logger } from '@renderer/utils/Logger';
import type { MarketAction } from '@shared/views/Market';

/** The Market screen's requests: each asks the game for something to read. */
export const marketClicks = {
  act(slotId: string, action: MarketAction): void {
    window.falconer
      .invoke('game-views:market-action', { slotId, action })
      .catch((error: unknown) => Logger.error('market request not sent', error));
  },
};
