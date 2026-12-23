import { matchesCategory } from '@renderer/screens/character/depot/matchesCategory';
import { IMBUEMENT_FILTER } from '@renderer/screens/insight/lootPresets/matchesLootFilter';
import type { DropHistory } from '@shared/views/DropHistory';
import { DEPOT_SORT_CATEGORIES } from '@shared/views/depotSortCategories';

/** The category column's words: the first of the depot's categories the item is in. */
export function categoryOf(itemId: number, history: DropHistory): string {
  const item = { kindId: itemId, slot: history.items[itemId]?.slot ?? undefined };
  const category = DEPOT_SORT_CATEGORIES.find(({ key }) =>
    matchesCategory(item, key, history.creatureProductIds),
  );
  if (category) return category.title;

  return history.imbuementMaterialIds.includes(itemId) ? 'Imbuement material' : 'Other';
}

/** The filter buttons: the depot's categories, then imbuement materials. */
export function listCategoryChoices(
  history: DropHistory | null,
): Array<{ key: string; title: string; iconItemId: number }> {
  return [
    ...DEPOT_SORT_CATEGORIES,
    {
      key: IMBUEMENT_FILTER,
      title: 'Imbuement materials',
      iconItemId: history?.imbuementMaterialIds[0] ?? 0,
    },
  ];
}
