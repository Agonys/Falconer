import type { GameMessage } from '@core/protocol/messageTypes';
import type { CarriedItem, Inventory } from '@core/session/SessionState';
import type { ItemAction, ItemPlace, ItemTarget } from './ItemClick';

function findItem(inventory: Inventory, place: ItemPlace): CarriedItem | null {
  if (place.container === 'equipment') return inventory.equipment[place.slot] ?? null;

  return inventory[place.container][place.index] ?? null;
}

/** As the game: what has a slot is put on, what is worn comes off, with the same message. */
function createEquipMessage(item: CarriedItem, place: ItemPlace): GameMessage | null {
  if (place.container === 'equipment') {
    return { type: 'equip-item', ref: { container: place.container, slot: place.slot } };
  }
  if (!item.isEquippable) return null;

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
  if (isWholeKind && place.container === 'equipment') return null;

  const carried =
    isWholeKind && place.container !== 'equipment'
      ? countKind(inventory, place.container, item.kindId)
      : item.count;

  return carried === count ? { type: 'destroy-backpack-item', uid, all: isWholeKind } : null;
}

/**
 * The message a click in an item's menu sends, as the game's own menu does; null when the item
 * isn't at its place any more, or the game wouldn't offer that there.
 */
export function createItemMessage(
  inventory: Inventory,
  target: ItemTarget,
  action: ItemAction,
): GameMessage | null {
  const { place, uid } = target;
  const item = findItem(inventory, place);
  if (!item || item.uid !== uid) return null;

  const { kindId } = item;
  switch (action.type) {
    case 'equip':
      return createEquipMessage(item, place);
    case 'lock-sell':
      if (place.container === 'satchel' || item.isBound) return null;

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
    case 'destroy':
      return createDestroyMessage(inventory, item, target, action);
  }
}
