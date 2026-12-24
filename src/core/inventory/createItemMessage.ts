import type { GameMessage } from '@core/protocol/messageTypes';
import type { CarriedItem, Inventory } from '@core/session/SessionState';
import { createDepotTransferMessage } from './createDepotTransferMessage';
import { createMoveMessage } from './createMoveMessage';
import { findItem } from './findItem';
import type { ItemAction, ItemPlace, ItemTarget } from './ItemClick';
import type { ItemContainers } from './ItemContainers';

/** As the game: what has a slot is put on, what is worn comes off, with the same message. */
function createEquipMessage(item: CarriedItem, place: ItemPlace): GameMessage | null {
  if (place.container === 'equipment') {
    return { type: 'equip-item', ref: { container: place.container, slot: place.slot } };
  }
  if (place.container === 'depot' || !item.slot) return null;

  return { type: 'equip-item', ref: { container: place.container, index: place.index } };
}

/**
 * "Use" on a training weapon, as the game's Training tab does it: an `equip-item` of it, from a
 * bag, which walks the character to the dummy. In town alone, so it ends no hunt; not with the
 * depot open, where the same message would store it.
 */
function createUseMessage(
  inventory: ItemContainers,
  item: CarriedItem,
  place: ItemPlace,
  isInTown: boolean,
): GameMessage | null {
  if (!item.trains || !isInTown || inventory.depot) return null;
  if (place.container !== 'backpack' && place.container !== 'satchel') return null;

  return { type: 'equip-item', ref: { container: place.container, index: place.index } };
}

function countKind(inventory: Inventory, bag: 'backpack' | 'satchel', kindId: number): number {
  return inventory[bag].reduce(
    (total, item) => total + (item?.kindId === kindId ? item.count : 0),
    0,
  );
}

/** Nothing unless there are exactly as many as the player was told. */
function createDestroyMessage(
  inventory: Inventory,
  item: CarriedItem,
  { place, uid }: ItemTarget,
  { isWholeKind, count }: { isWholeKind: boolean; count: number },
): GameMessage | null {
  // The game offers no destroying in the depot.
  if (place.container === 'depot') return null;
  if (isWholeKind && place.container === 'equipment') return null;

  const carried =
    isWholeKind && place.container !== 'equipment'
      ? countKind(inventory, place.container, item.kindId)
      : item.count;

  return carried === count ? { type: 'destroy-backpack-item', uid, all: isWholeKind } : null;
}

/**
 * The message a click in an item's menu or a drop sends, as the game's own menu does; null when the item
 * isn't at its place any more, or the game wouldn't offer that there.
 */
export function createItemMessage(
  inventory: ItemContainers,
  target: ItemTarget,
  action: ItemAction,
  lootDestination?: 'backpack' | 'satchel',
  isInTown = false,
): GameMessage | null {
  const { place, uid } = target;
  const item = findItem(inventory, place);
  if (!item || item.uid !== uid) return null;

  const { kindId } = item;
  switch (action.type) {
    case 'equip':
      return createEquipMessage(item, place);
    case 'use':
      return createUseMessage(inventory, item, place, isInTown);
    case 'lock-sell':
      if (place.container === 'satchel' || place.container === 'depot' || item.isBound) return null;

      return { type: 'set-sell-lock', uid, locked: action.isLocked };
    case 'loot-destination':
      return { type: 'set-loot-destination', itemId: kindId, destination: action.destination };
    case 'analyzer-value':
      if (action.mode !== 'custom')
        return { type: 'set-analyzer-value', itemId: kindId, mode: action.mode };

      return {
        type: 'set-analyzer-value',
        itemId: kindId,
        mode: action.mode,
        value: action.value,
      };
    case 'move':
      return createMoveMessage(inventory, item, place, action);
    case 'depot-transfer':
      return createDepotTransferMessage(inventory, item, place, action, lootDestination);
    case 'destroy':
      return createDestroyMessage(inventory, item, target, action);
  }
}
