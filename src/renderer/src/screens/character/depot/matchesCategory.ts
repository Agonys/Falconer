import type { SheetItem } from '@shared/views/CharacterSheet';

// The potions and ammunition the game's own filters list: no message says them.
const POTION_IDS: ReadonlySet<number> = new Set([
  7876, 266, 236, 239, 7643, 23375, 268, 237, 238, 23373, 7642, 23374,
]);
const AMMO_IDS: ReadonlySet<number> = new Set([
  3447, 3446, 3448, 774, 763, 761, 762, 7364, 7363, 14251, 14252, 7365, 3450, 3449, 16143, 16142,
  15793, 16141, 6528, 35902, 35901,
]);

/** Whether the item is of that category, as the game's depot filters it. */
export function matchesCategory(
  item: Pick<SheetItem, 'kindId' | 'slot'>,
  category: string,
  creatureProductIds: readonly number[],
): boolean {
  if (category === 'potion') return POTION_IDS.has(item.kindId);
  if (category === 'creature') return creatureProductIds.includes(item.kindId);
  if (category === 'ammo' && AMMO_IDS.has(item.kindId)) return true;

  return item.slot === category;
}
