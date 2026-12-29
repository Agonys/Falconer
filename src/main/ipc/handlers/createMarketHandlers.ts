import type { MarketService } from '@main/game/market/MarketService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isMarketAcceptRequest } from './isMarketAcceptRequest';
import { isMarketActionRequest } from './isMarketActionRequest';
import { isMarketOfferRequest } from './isMarketOfferRequest';
import { isTraderTradeRequest } from './isTraderTradeRequest';

export function createMarketHandlers(
  market: MarketService,
): InvokeHandlers<
  | 'game-views:market-action'
  | 'game-views:market-offer'
  | 'game-views:market-accept'
  | 'game-views:trader-trade'
> {
  return {
    'game-views:market-action': {
      isValidRequest: isMarketActionRequest,
      handle: ({ slotId, action }) => {
        market.act(slotId, action);

        return undefined;
      },
    },
    'game-views:market-offer': {
      isValidRequest: isMarketOfferRequest,
      handle: ({ slotId, offer }) => {
        market.createOffer(slotId, offer);

        return undefined;
      },
    },
    'game-views:market-accept': {
      isValidRequest: isMarketAcceptRequest,
      handle: ({ slotId, take }) => {
        market.acceptOffer(slotId, take);

        return undefined;
      },
    },
    'game-views:trader-trade': {
      isValidRequest: isTraderTradeRequest,
      handle: ({ slotId, trade }) => {
        market.trade(slotId, trade);

        return undefined;
      },
    },
  };
}
