import { toLootRarity } from '@core/messages/toLootRarity';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';
import type { ItemCatalog } from './DropData';
import { toCatalogItem } from './toCatalogItem';

/** The file's catalog; null if it isn't one. A field that can't be read is unknown. */
export function parseItemCatalog(stored: unknown): ItemCatalog | null {
  if (!isRecord(stored)) return null;

  const catalog: ItemCatalog = {};
  for (const [itemId, item] of Object.entries(stored)) {
    if (!isRecord(item) || !Number.isInteger(Number(itemId))) return null;

    catalog[Number(itemId)] = toCatalogItem({
      name: isString(item.name) ? item.name : null,
      rarity: toLootRarity(item.rarity),
      price: isFiniteNumber(item.price) ? item.price : null,
      slot: isString(item.slot) ? item.slot : null,
      isCreatureProduct: item.isCreatureProduct === true,
      isImbuementMaterial: item.isImbuementMaterial === true,
    });
  }

  return catalog;
}
