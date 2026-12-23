import type { DropCatalogItem } from '@shared/views/DropHistory';

export type CatalogItemFacts = Omit<
  DropCatalogItem,
  'isCreatureProduct' | 'isImbuementMaterial'
> & { isCreatureProduct: boolean; isImbuementMaterial: boolean };

/** One catalog entry, its keys always in one order; the material marks only when true. */
export function toCatalogItem(facts: CatalogItemFacts): DropCatalogItem {
  const { name, rarity, price, slot, isCreatureProduct, isImbuementMaterial } = facts;

  return {
    name,
    rarity,
    price,
    slot,
    ...(isCreatureProduct && { isCreatureProduct }),
    ...(isImbuementMaterial && { isImbuementMaterial }),
  };
}
