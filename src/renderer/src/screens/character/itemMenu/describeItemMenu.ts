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
  /** "Use" on a training weapon carried; null on anything else. */
  use: {
    skill: string;
    /** Why it can't be used now; null: it can. */
    blocked: string | null;
  } | null;
  /** Nothing in the satchel is ever sold, and a bound item can't be. */
  canLock: boolean;
  /** Coins are always picked up and never dispatched. */
  isCoin: boolean;
  /** It has imbuement slots, is worn or carried, and the depot is closed. */
  canImbue: boolean;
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

function describeUse(
  inventory: ItemContainers,
  { trains }: SheetItem,
  { container }: ItemPlace,
  isInTown: boolean,
): ItemMenuOffer['use'] {
  if (!trains || (container !== 'backpack' && container !== 'satchel')) return null;

  // With the depot open the game's `equip-item` would store it instead.
  const depotHint = inventory.depot ? 'Close the depot first' : null;

  return { skill: trains, blocked: isInTown ? depotHint : 'Training starts in the city only' };
}

export function describeItemMenu(
  inventory: ItemContainers,
  item: SheetItem,
  place: ItemPlace,
  isInTown = false,
): ItemMenuOffer {
  const isWorn = place.container === 'equipment';
  const isStored = place.container === 'depot';
  const transferLabel = isStored ? 'Withdraw' : inventory.depot && !isWorn ? 'Store' : null;

  return {
    transferLabel,
    // The game offers no equipping from the depot's menu.
    equipLabel: isWorn ? 'De-equip' : item.slot && !isStored ? 'Equip' : null,
    use: describeUse(inventory, item, place, isInTown),
    canLock: place.container !== 'satchel' && !isStored && !item.isBound,
    isCoin: COIN_ITEM_IDS.has(item.kindId),
    canImbue: !isStored && !inventory.depot && item.stats.imbuementSlots > 0,
    wholeKind: findWholeKind(inventory, item, place),
  };
}
