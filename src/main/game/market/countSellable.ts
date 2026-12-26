import type { Inventory } from '@core/session/SessionState';

/**
 * How many of each item the backpack holds that the game's shop would take: nothing locked,
 * bound, imbued or tiered.
 */
export function countSellable(inventory: Inventory | null): Record<number, number> {
  const counts: Record<number, number> = {};
  for (const item of inventory?.backpack ?? []) {
    if (!item || item.isSellLocked || item.isBound || item.isImbued || item.tier) continue;

    counts[item.kindId] = (counts[item.kindId] ?? 0) + item.count;
  }

  return counts;
}
