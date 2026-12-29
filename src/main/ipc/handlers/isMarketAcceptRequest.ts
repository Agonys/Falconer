import type { OfferTake } from '@shared/views/Market';
import { isSlotId } from '@shared/workspace/isSlotId';

export function isMarketAcceptRequest(
  request: unknown,
): request is { slotId: string; take: OfferTake } {
  const { slotId, take } = Object(request) as { slotId?: unknown; take?: unknown };
  const { offerId, amount } = Object(take) as Record<string, unknown>;
  if (!isSlotId(slotId) || typeof offerId !== 'string' || offerId === '') return false;

  return Number.isSafeInteger(amount) && (amount as number) > 0;
}
