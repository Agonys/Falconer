import type { DispatchDestination } from '@shared/views/DispatchLoot';

/** What a loot code says of one item. */
export interface LootCodeEntry {
  itemId: number;
  /** Picked up while hunting. */
  autoLoot: boolean;
  /** Where it is dispatched; null: it isn't. */
  destination: DispatchDestination | null;
}
