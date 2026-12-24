import type { SheetItem } from '@shared/views/CharacterSheet';
import type { ItemPlace } from '@shared/views/ItemClick';

/**
 * What a plain click on an item does, away from the chest's tab, as in the game: with the depot
 * open it moves the item across; without it, it trains with a training weapon carried, or puts on
 * anything else that has a slot. null: nothing, as on a worn item.
 */
export function chooseClickAction(
  { slot, trains }: SheetItem,
  { container }: ItemPlace,
  isDepotOpen: boolean,
): 'transfer' | 'use' | 'equip' | null {
  if (isDepotOpen) return 'transfer';
  if (container === 'equipment') return null;
  if (trains && (container === 'backpack' || container === 'satchel')) return 'use';

  return slot ? 'equip' : null;
}
