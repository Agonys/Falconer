import { isDeepStrictEqual } from 'node:util';
import { createAcceptMessage } from '@core/market/createAcceptMessage';
import { createMarketMessage } from '@core/market/createMarketMessage';
import { createOfferMessage } from '@core/market/createOfferMessage';
import { createTradeMessage } from '@core/market/createTradeMessage';
import type { MarketAction } from '@core/market/MarketAction';
import type { OfferDraft } from '@core/market/OfferDraft';
import type { OfferTake } from '@core/market/OfferTake';
import type { TraderTrade } from '@core/market/TraderTrade';
import type { SessionState } from '@core/session/SessionState';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import { sendClick } from '@main/game/own/sendClick';
import type { MarketCatalogView, MarketView, TradersView } from '@shared/views/Market';
import { countSellable } from './countSellable';

/** `previous` itself while every part is the same object as before. */
function keepUnchanged<View extends object>(view: View, previous: View | null): View {
  const keys = Object.keys(view) as (keyof View)[];
  const isUnchanged = previous !== null && keys.every((key) => view[key] === previous[key]);

  return isUnchanged ? previous : view;
}

/** The Market screen's views, reads, trades and new offers: each request is one message. */
export class MarketService {
  static buildView(state: SessionState, previous: MarketView | null): MarketView | null {
    const { summary, book, ownOffers, history, coins, result } = state.market;
    // Nothing asked yet: not even the gold is worth telling.
    if (!summary && !book && !ownOffers && !history && coins === null) return null;

    const { gold, isPremium } = state;
    const view = { summary, book, ownOffers, history, coins, gold, isPremium, result };

    return keepUnchanged(view, previous);
  }

  static buildCatalogView(
    state: SessionState,
    previous: MarketCatalogView | null,
  ): MarketCatalogView | null {
    const { items } = state.market;
    if (!items) return null;

    const view = { items, requirements: state.itemRequirements, values: state.itemValues };

    return keepUnchanged(view, previous);
  }

  static buildTradersView(state: SessionState, previous: TradersView | null): TradersView | null {
    const { shopOffers, valuables } = state.market;
    if (!shopOffers && !valuables) return null;

    // Counted again with every message: the old object stays while the counts are the same.
    const counts = countSellable(state.inventory);
    const sellable = isDeepStrictEqual(previous?.sellable, counts) ? previous?.sellable : counts;
    const view = {
      shopOffers,
      valuables,
      gold: state.gold,
      sellable: sellable ?? counts,
      creatureProductIds: state.creatureProductIds,
    };

    return keepUnchanged(view, previous);
  }

  constructor(private readonly slots: PlayingSlots) {}

  /** A click, or the screen loading: one message. The server answers it. */
  act(slotId: string, action: MarketAction): void {
    sendClick(this.slots, slotId, createMarketMessage(action));
  }

  /** The player's "Create offer": one message. */
  createOffer(slotId: string, offer: OfferDraft): void {
    sendClick(this.slots, slotId, createOfferMessage(offer));
  }

  /** The player's "Confirm buy" or "Confirm sell": one message, however many offers. */
  acceptOffer(slotId: string, take: OfferTake): void {
    sendClick(this.slots, slotId, createAcceptMessage(take));
  }

  /** The player's confirmed buy or sale: one message. */
  trade(slotId: string, trade: TraderTrade): void {
    sendClick(this.slots, slotId, createTradeMessage(trade));
  }
}
