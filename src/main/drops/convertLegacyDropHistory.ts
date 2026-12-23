import { toLootRarity } from '@core/messages/toLootRarity';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';
import type { LootRarity } from '@shared/views/HuntSummary';
import type { DropCounts, ItemCatalog } from './DropData';
import { toCatalogItem } from './toCatalogItem';

export interface DropData {
  counts: DropCounts;
  catalog: ItemCatalog;
}

function toRecords(stored: unknown): Record<string, unknown>[] {
  return Array.isArray(stored) ? stored.filter(isRecord) : [];
}

function toNumberSet(stored: unknown): Set<number> {
  return new Set(Array.isArray(stored) ? stored.filter(isFiniteNumber) : []);
}

/** The first shape of `drop-history.json`: one file with a `characters` list. */
export function isLegacyDropHistory(stored: unknown): stored is Record<string, unknown> {
  return isRecord(stored) && Array.isArray(stored.characters);
}

/** Each item's rarity as last said: the characters oldest first, then the latest drops. */
function latestRarities(
  characters: Record<string, unknown>[],
  recent: Record<string, unknown>[],
): Map<number, LootRarity> {
  const stacks = [
    ...[...characters]
      .sort((first, second) => Number(first.lastDropAt) - Number(second.lastDropAt))
      .flatMap((entry) => [...toRecords(entry.allTime), ...toRecords(entry.hunt)]),
    ...[...recent].sort((first, second) => Number(first.at) - Number(second.at)),
  ];
  const rarities = new Map<number, LootRarity>();
  for (const { itemId, rarity } of stacks) {
    const known = toLootRarity(rarity);
    if (known && isFiniteNumber(itemId)) rarities.set(itemId, known);
  }

  return rarities;
}

/** A character's counts, its rarities added together. */
function sumItems(allTime: unknown): Record<number, number> {
  const items: Record<number, number> = {};
  for (const { itemId, count } of toRecords(allTime)) {
    if (!isFiniteNumber(itemId) || !isFiniteNumber(count)) continue;
    items[itemId] = (items[itemId] ?? 0) + count;
  }

  return items;
}

/**
 * The old file as the two new ones. Its current hunts and latest drops are not kept: they are
 * memory only now.
 */
export function convertLegacyDropHistory(stored: Record<string, unknown>): DropData {
  const characters = toRecords(stored.characters);
  const rarities = latestRarities(characters, toRecords(stored.recent));
  const facts = isRecord(stored.items) ? stored.items : {};
  const creatureProductIds = toNumberSet(stored.creatureProductIds);
  const imbuementMaterialIds = toNumberSet(stored.imbuementMaterialIds);

  const counts: DropCounts = {};
  const catalog: ItemCatalog = {};
  for (const { character, allTime } of characters) {
    if (!isString(character)) continue;

    const items = sumItems(allTime);
    const before = counts[character] ?? {};
    for (const [key, count] of Object.entries(items)) {
      const itemId = Number(key);
      before[itemId] = (before[itemId] ?? 0) + count;

      const item = facts[key];
      const record = isRecord(item) ? item : {};
      const stats = isRecord(record.stats) ? record.stats : {};
      catalog[itemId] = toCatalogItem({
        name: isString(stats.name) ? stats.name : null,
        rarity: rarities.get(itemId) ?? null,
        price: isFiniteNumber(record.npcValue) ? record.npcValue : null,
        slot: isString(stats.slot) ? stats.slot : null,
        isCreatureProduct: creatureProductIds.has(itemId),
        isImbuementMaterial: imbuementMaterialIds.has(itemId),
      });
    }
    counts[character] = before;
  }

  return { counts, catalog };
}
