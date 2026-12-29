import type { MarketAction } from '@shared/views/Market';
import { isSlotId } from '@shared/workspace/isSlotId';

/** Every action there is, checked complete by the type. */
const ACTION_TYPES: Record<MarketAction['type'], true> = {
  'open-shop': true,
  'open-valuables': true,
  'open-auction': true,
  browse: true,
  'my-offers': true,
  history: true,
};

export function isMarketActionRequest(
  request: unknown,
): request is { slotId: string; action: MarketAction } {
  const { slotId, action } = Object(request) as { slotId?: unknown; action?: unknown };
  const { type, itemId } = Object(action) as { type?: unknown; itemId?: unknown };
  if (!isSlotId(slotId) || typeof type !== 'string') return false;
  if (!Object.hasOwn(ACTION_TYPES, type)) return false;

  return type !== 'browse' || itemId === null || Number.isInteger(itemId);
}
