import type { TraderTrade } from '@shared/views/Market';
import { isSlotId } from '@shared/workspace/isSlotId';

/** Every trade there is, checked complete by the type. */
const TRADE_TYPES: Record<TraderTrade['type'], true> = {
  'shop-buy': true,
  'shop-sell': true,
  'valuables-buy': true,
};

export function isTraderTradeRequest(
  request: unknown,
): request is { slotId: string; trade: TraderTrade } {
  const { slotId, trade } = Object(request) as { slotId?: unknown; trade?: unknown };
  const { type, itemId, amount } = Object(trade) as Record<string, unknown>;
  if (!isSlotId(slotId) || typeof type !== 'string') return false;
  if (!Object.hasOwn(TRADE_TYPES, type)) return false;

  return Number.isInteger(itemId) && Number.isInteger(amount) && (amount as number) > 0;
}
