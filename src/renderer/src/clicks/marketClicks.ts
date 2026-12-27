import { Logger } from '@renderer/utils/Logger';
import type { MarketAction, TraderTrade } from '@shared/views/Market';

/** The Market screen's requests: reads, and the traders' trades. */
export const marketClicks = {
  act(slotId: string, action: MarketAction): void {
    window.falconer
      .invoke('game-views:market-action', { slotId, action })
      .catch((error: unknown) => Logger.error('market request not sent', error));
  },

  /** Only from the player's confirmation: it spends gold, tokens or items. */
  trade(slotId: string, trade: TraderTrade): void {
    window.falconer
      .invoke('game-views:trader-trade', { slotId, trade })
      .catch((error: unknown) => Logger.error('trade not sent', error));
  },
};
