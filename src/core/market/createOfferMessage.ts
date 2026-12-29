import type { GameMessage } from '@core/protocol/messageTypes';
import type { OfferDraft } from './OfferDraft';

/** `market-create-offer` as the game's page sends it: no tier 0, `anonymous` only when true. */
export function createOfferMessage(draft: OfferDraft): GameMessage {
  const { kind, itemId, tier, amount, piecePrice, isAnonymous } = draft;

  return {
    type: 'market-create-offer',
    kind,
    itemId,
    amount,
    piecePrice,
    ...(tier > 0 && { tier }),
    ...(isAnonymous && { anonymous: true }),
  };
}
