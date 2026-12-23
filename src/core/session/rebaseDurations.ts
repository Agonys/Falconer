import type { CarriedItem, Inventory } from './SessionState';

/**
 * Worn items' time left as of now, for a character that leaves a place or enters one: it runs
 * out only while worn on a hunt.
 */
export function rebaseDurations(
  inventory: Inventory,
  wasRunning: boolean,
  nowMs: number,
): Inventory {
  const rebase = (item: CarriedItem | null): CarriedItem | null => {
    if (!item?.duration) return item;

    const { remainingMs, saidAtMs } = item.duration;
    const spentMs = wasRunning ? Math.max(0, nowMs - saidAtMs) : 0;
    const duration = {
      ...item.duration,
      remainingMs: Math.max(0, remainingMs - spentMs),
      saidAtMs: nowMs,
    };

    return { ...item, duration };
  };
  const equipment = Object.fromEntries(
    Object.entries(inventory.equipment).map(([slot, item]) => [slot, rebase(item)]),
  );

  return { ...inventory, equipment };
}
