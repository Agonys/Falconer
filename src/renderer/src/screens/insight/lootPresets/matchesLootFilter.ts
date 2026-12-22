import { matchesCategory } from '@renderer/screens/character/depot/matchesCategory';

/** The filter chip beside the depot's categories. */
export const IMBUEMENT_FILTER = 'imbuement';

export interface FilterFacts {
  /** Where the item is worn, as the Cyclopedia says; undefined: nowhere, or not known. */
  slot: string | undefined;
  creatureProductIds: readonly number[];
  imbuementMaterialIds: readonly number[];
}

/** Whether the item is listed under the chosen filter; null: all of them are. */
export function matchesLootFilter(
  itemId: number,
  filter: string | null,
  { slot, creatureProductIds, imbuementMaterialIds }: FilterFacts,
): boolean {
  if (filter === null) return true;
  if (filter === IMBUEMENT_FILTER) return imbuementMaterialIds.includes(itemId);

  return matchesCategory({ kindId: itemId, slot }, filter, creatureProductIds);
}
