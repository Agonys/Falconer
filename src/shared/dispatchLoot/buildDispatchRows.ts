import type { SheetItem } from '@shared/views/CharacterSheet';
import type { DispatchDestination, DispatchView } from '@shared/views/DispatchLoot';

export const DISPATCH_DESTINATIONS: readonly DispatchDestination[] = ['sell', 'depot', 'guild'];

/** Gold, platinum and crystal coins: the game never lists them. */
export const COIN_ITEM_IDS = new Set([3031, 3035, 3043]);

export interface DispatchRow {
  /** The first stack of the kind carried, for its picture and name. */
  item: SheetItem;
  /** What the shop pays for one; null: it doesn't buy it. */
  unitPrice: number | null;
  isGuildable: boolean;
  /** How many of the backpack's may go each way. */
  counts: Record<DispatchDestination, number>;
  isMarked: boolean;
  /** Where it goes once marked; unmarked, where it's counted for. */
  destination: DispatchDestination;
}

/**
 * The game's list: each kind in the backpack (not the satchel, nothing worn) with a copy that can
 * go somewhere. Locked, bound, imbued and tiered copies are neither sold nor given to the guild;
 * imbued ones aren't stored either.
 */
export function buildDispatchRows(
  backpack: readonly (SheetItem | null)[],
  view: DispatchView,
): DispatchRow[] {
  const guildable = new Set(view.guildItemIds);
  const marked = new Set(view.markedItemIds);
  const rows = new Map<number, DispatchRow>();

  for (const item of backpack) {
    if (!item || COIN_ITEM_IDS.has(item.itemId)) continue;

    let row = rows.get(item.itemId);
    if (!row) {
      row = {
        item,
        unitPrice: item.npcValue ?? null,
        isGuildable: guildable.has(item.itemId),
        counts: { sell: 0, depot: 0, guild: 0 },
        isMarked: marked.has(item.itemId),
        destination: 'sell',
      };
      rows.set(item.itemId, row);
    }
    const isFree = !item.isSellLocked && !item.isBound && !item.isImbued && !item.tier;
    if (row.unitPrice !== null && isFree) row.counts.sell += item.count;
    if (!item.isImbued) row.counts.depot += item.count;
    if (row.isGuildable && isFree) row.counts.guild += item.count;
  }

  const listed = [...rows.values()].filter(({ counts }) =>
    DISPATCH_DESTINATIONS.some((destination) => counts[destination] > 0),
  );
  for (const row of listed) {
    if (row.isMarked) row.destination = view.routes[row.item.itemId] ?? 'sell';
    else row.destination = row.counts.sell > 0 ? 'sell' : 'depot';
  }

  return listed;
}
