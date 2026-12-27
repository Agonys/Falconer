import type { GameMessage } from '@core/protocol/messageTypes';
import type { TraderTrade } from './TraderTrade';

/** The one message of a trade, in the shape the game's page sends it. */
export function createTradeMessage({ type, itemId, amount }: TraderTrade): GameMessage {
  return { type, itemId, amount };
}
