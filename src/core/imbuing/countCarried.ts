import type { Inventory } from '@core/session/SessionState';

/** How many of each kind the backpack and the satchel hold. */
export function countCarried(inventory: Inventory | null): Record<number, number> {
  const counts: Record<number, number> = {};

  for (const item of [...(inventory?.backpack ?? []), ...(inventory?.satchel ?? [])]) {
    if (item) counts[item.kindId] = (counts[item.kindId] ?? 0) + item.count;
  }

  return counts;
}
