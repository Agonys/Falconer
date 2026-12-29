import type { GameMessage } from '@core/protocol/messageTypes';
import type { OfferTake } from './OfferTake';

export function createAcceptMessage({ offerId, amount }: OfferTake): GameMessage {
  return { type: 'market-accept-offer', offerId, amount };
}
