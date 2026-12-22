import type { CharacterSheet, SheetItem } from './CharacterSheet';

type MaterialLists = Pick<CharacterSheet, 'imbuementMaterialIds' | 'creatureProductIds'>;

/** As the game's tooltip: an imbuement's material isn't also called a creature product. */
export function findMaterial(itemId: number, lists: MaterialLists): SheetItem['material'] {
  if (lists.imbuementMaterialIds.includes(itemId)) return 'imbuement';

  return lists.creatureProductIds.includes(itemId) ? 'creature' : undefined;
}
