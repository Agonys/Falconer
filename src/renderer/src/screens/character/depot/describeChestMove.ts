import type { CellPlace } from '@renderer/screens/character/itemDrag/cellPlace';
import type { ItemTarget } from '@shared/views/ItemClick';

/** A stack in the account chest, by its id: its item's `uid` changes with every update. */
export interface ChestTarget {
  place: { container: 'chest'; index: number };
  pileId: string;
}

/** What is clicked or held in the window: an item, or a stack in the chest. */
export type BoardTarget = ItemTarget | ChestTarget;

export type ChestMove =
  | { type: 'deposit-item'; target: ItemTarget }
  | { type: 'withdraw-item'; pileId: string; to?: 'backpack' | 'satchel' };

export function isChestTarget(target: BoardTarget): target is ChestTarget {
  return 'pileId' in target;
}

/**
 * What a click (`to` null) or a drop does with the chest's tab open, as the game's window: a
 * carried item goes in, a stack of the chest comes out to the bag it is dropped on. null:
 * nothing to do with the chest.
 */
export function describeChestMove(target: BoardTarget, to: CellPlace | null): ChestMove | null {
  if (isChestTarget(target)) {
    const { pileId } = target;
    if (!to) return { type: 'withdraw-item', pileId };
    if (to.container !== 'backpack' && to.container !== 'satchel') return null;

    return { type: 'withdraw-item', pileId, to: to.container };
  }

  const { container } = target.place;
  if (container !== 'backpack' && container !== 'satchel') return null;
  if (to && to.container !== 'chest') return null;

  return { type: 'deposit-item', target };
}
