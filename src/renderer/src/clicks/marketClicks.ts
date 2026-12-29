import { Logger } from '@renderer/utils/Logger';
import type { MarketAction, OfferDraft, OfferTake, TraderTrade } from '@shared/views/Market';

/** The Market screen's requests: reads, trades and new offers. */
export const marketClicks = {
  act(slotId: string, action: MarketAction): void {
    window.falconer
      .invoke('game-views:market-action', { slotId, action })
      .catch((error: unknown) => Logger.error('market request not sent', error));
  },

  /** Only from "Create offer": it takes the fee, and reserves gold or items. */
  createOffer(slotId: string, offer: OfferDraft): void {
    window.falconer
      .invoke('game-views:market-offer', { slotId, offer })
      .catch((error: unknown) => Logger.error('offer not sent', error));
  },

  /** Only from "Confirm buy" or "Confirm sell": it spends gold or items. */
  acceptOffer(slotId: string, take: OfferTake): void {
    window.falconer
      .invoke('game-views:market-accept', { slotId, take })
      .catch((error: unknown) => Logger.error('offer not accepted', error));
  },

  /** Only from the player's confirmation: it spends gold, tokens or items. */
  trade(slotId: string, trade: TraderTrade): void {
    window.falconer
      .invoke('game-views:trader-trade', { slotId, trade })
      .catch((error: unknown) => Logger.error('trade not sent', error));
  },
};
