import type { GameMessage } from '@core/protocol/messageTypes';
import type { MarketAction } from './MarketAction';

/** The one message of a request of the Market. */
export function createMarketMessage(action: MarketAction): GameMessage {
  switch (action.type) {
    case 'open-shop':
      return { type: 'shop-open' };
    case 'open-valuables':
      return { type: 'valuables-open' };
    case 'open-auction':
      return { type: 'market-open' };
    case 'browse':
      return { type: 'market-browse', itemId: action.itemId };
    case 'my-offers':
      return { type: 'market-my-offers' };
    case 'history':
      return { type: 'market-my-history' };
  }
}
