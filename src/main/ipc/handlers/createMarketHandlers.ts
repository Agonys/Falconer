import type { MarketService } from '@main/game/market/MarketService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isMarketActionRequest } from './isMarketActionRequest';

export function createMarketHandlers(
  market: MarketService,
): InvokeHandlers<'game-views:market-action'> {
  return {
    'game-views:market-action': {
      isValidRequest: isMarketActionRequest,
      handle: ({ slotId, action }) => {
        market.act(slotId, action);

        return undefined;
      },
    },
  };
}
