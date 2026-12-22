import type { ItemContainers } from '@renderer/screens/character/ItemContainers';
import { COIN_ITEM_IDS } from '@shared/dispatchLoot/buildDispatchRows';
import type { SheetItem } from '@shared/views/CharacterSheet';
import type { ItemPlace, ItemTarget } from '@shared/views/ItemClick';

/** What an item's menu offers, by the game's own rules. */
export interface ItemMenuOffer {
  /** With the depot open: across to it or back; null anywhere else. */
  transferLabel: 'Store' | 'Withdraw' | null;
  /** null: it has no equipment slot. */
  equipLabel: 'Equip' | 'De-equip' | null;
  /** Nothing in the satchel is ever sold, and a bound item can't be. */
  canLock: boolean;
  /** Coins are always picked up and never dispatched. */
  isCoin: boolean;
  /** Its kind in the same bag, when there is more of it than this stack; null: there isn't. */
  wholeKind: { count: number; bag: 'backpack' | 'satchel' } | null;
}

/** The clicked item, while it is still where it was clicked. */
export function findTarget(
  inventory: ItemContainers,
  { place, uid }: ItemTarget,
): SheetItem | null {
  const item =
    place.container === 'equipment'
      ? inventory.equipment[place.slot]
      : inventory[place.container]?.[place.index];

  return item && item.uid === uid ? item : null;
}

function findWholeKind(
  inventory: ItemContainers,
  item: SheetItem,
  place: ItemPlace,
): ItemMenuOffer['wholeKind'] {
  if (place.container === 'equipment' || place.container === 'depot') return null;

  const stacks = inventory[place.container].filter((other) => other?.kindId === item.kindId);
  if (stacks.length < 2) return null;

  const count = stacks.reduce((total, stack) => total + (stack?.count ?? 0), 0);

  return { count, bag: place.container };
}

export function describeItemMenu(
  inventory: ItemContainers,
  item: SheetItem,
  place: ItemPlace,
): ItemMenuOffer {
  const isWorn = place.container === 'equipment';
  const isStored = place.container === 'depot';
  const transferLabel = isStored ? 'Withdraw' : inventory.depot && !isWorn ? 'Store' : null;

  return {
    transferLabel,
    // The game offers no equipping from the depot's menu.
    equipLabel: isWorn ? 'De-equip' : item.slot && !isStored ? 'Equip' : null,
    canLock: place.container !== 'satchel' && !isStored && !item.isBound,
    isCoin: COIN_ITEM_IDS.has(item.kindId),
    wholeKind: findWholeKind(inventory, item, place),
  };
}
