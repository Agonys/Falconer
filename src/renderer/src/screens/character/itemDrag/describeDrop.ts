import { findTarget } from '@renderer/screens/character/itemMenu/describeItemMenu';
import type { CharacterSheet } from '@shared/views/CharacterSheet';
import type { ItemMove, ItemPlace, ItemTarget } from '@shared/views/ItemClick';

type Inventory = NonNullable<CharacterSheet['inventory']>;

export interface ItemDrop {
  /** With the whole stack as its count. */
  move: ItemMove;
  /** The player can say how many go. */
  isDivisible: boolean;
}

/** What letting go there does, by the server's own rules; null: nothing. */
export function describeDrop(
  inventory: Inventory,
  source: ItemTarget,
  to: ItemPlace,
): ItemDrop | null {
  const { place: from } = source;
  const item = findTarget(inventory, source);
  if (!item) return null;

  const { count } = item;
  if (to.container === 'equipment') {
    if (from.container === 'equipment' || item.slot !== to.slot) return null;

    // It takes what fits on by itself: one ring of a pile.
    const toUid = inventory.equipment[to.slot]?.uid ?? null;

    return { move: { to, toUid, count, stackCount: count }, isDivisible: false };
  }

  const bag = inventory[to.container];
  if (to.index >= bag.length) return null;

  const other = bag[to.index];
  if (other === item) return null;
  // What is worn changes places only with what fits in its stead.
  if (from.container === 'equipment' && other && other.slot !== from.slot) return null;

  return {
    move: { to, toUid: other?.uid ?? null, count, stackCount: count },
    isDivisible: item.isStackable === true && count > 1,
  };
}
