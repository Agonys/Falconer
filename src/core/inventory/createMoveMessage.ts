import type { GameMessage } from '@core/protocol/messageTypes';
import type { CarriedItem } from '@core/session/SessionState';
import { findItem } from './findItem';
import type { ItemMove, ItemPlace } from './ItemClick';
import type { ItemContainers } from './ItemContainers';
import { toMessagePlace } from './toMessagePlace';

/** The server takes nothing that doesn't fit the slot, on its way on or, swapped, on its way off. */
function canLie(
  inventory: ItemContainers,
  item: CarriedItem,
  from: ItemPlace,
  to: ItemPlace,
  other: CarriedItem | null,
): boolean {
  if (to.container === 'equipment') return from.container !== 'equipment' && item.slot === to.slot;
  if (to.index >= (inventory[to.container]?.length ?? 0)) return false;

  return from.container !== 'equipment' || !other || other.slot === from.slot;
}

/** `item`: what is at `from`. A count goes with a part of a stack only, as in the game. */
export function createMoveMessage(
  inventory: ItemContainers,
  item: CarriedItem,
  from: ItemPlace,
  { to, toUid, count, stackCount }: ItemMove,
): GameMessage | null {
  const other = findItem(inventory, to);
  // Another item there would be pushed on or swapped, which isn't what the player saw.
  if (other ? other.uid !== toUid : toUid !== null) return null;
  if (other === item || !canLie(inventory, item, from, to, other)) return null;
  if (item.count !== stackCount || count < 1 || count > stackCount) return null;
  const move = {
    type: 'move-item',
    from: toMessagePlace(from, item.uid),
    to: toMessagePlace(to, other?.uid),
  };
  if (count === stackCount) return move;
  if (!item.isStackable || to.container === 'equipment') return null;

  return { ...move, count };
}
