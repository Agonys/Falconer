import type { OfferDraft } from '@shared/views/Market';
import { isSlotId } from '@shared/workspace/isSlotId';

function isCount(value: unknown): boolean {
  return Number.isSafeInteger(value) && (value as number) > 0;
}

export function isMarketOfferRequest(
  request: unknown,
): request is { slotId: string; offer: OfferDraft } {
  const { slotId, offer } = Object(request) as { slotId?: unknown; offer?: unknown };
  const { kind, itemId, tier, amount, piecePrice, isAnonymous } = Object(offer) as Record<
    string,
    unknown
  >;
  if (!isSlotId(slotId) || (kind !== 'sell' && kind !== 'buy')) return false;
  if (itemId !== null && !Number.isInteger(itemId)) return false;
  if (!Number.isInteger(tier) || (tier as number) < 0) return false;

  return isCount(amount) && isCount(piecePrice) && typeof isAnonymous === 'boolean';
}
