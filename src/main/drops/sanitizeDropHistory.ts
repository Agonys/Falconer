import { toItemStats } from '@core/messages/toItemStats';
import { toLootRarity } from '@core/messages/toLootRarity';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';
import type {
  CharacterDrops,
  DropHistory,
  DroppedItemFacts,
  DropTotal,
  RecentDrop,
} from '@shared/views/DropHistory';
import { emptyDropHistory } from './emptyDropHistory';

function toList<Value>(stored: unknown, read: (entry: unknown) => Value | null): Value[] {
  return Array.isArray(stored) ? stored.flatMap((entry) => read(entry) ?? []) : [];
}

function toId(value: unknown): number | null {
  return isFiniteNumber(value) ? value : null;
}

function toTotal(entry: unknown): DropTotal | null {
  if (!isRecord(entry) || !isFiniteNumber(entry.itemId) || !isFiniteNumber(entry.count))
    return null;

  return { itemId: entry.itemId, rarity: toLootRarity(entry.rarity), count: entry.count };
}

function toRecent(entry: unknown): RecentDrop | null {
  const total = toTotal(entry);
  if (!total || !isRecord(entry)) return null;
  if (!isString(entry.character) || !isFiniteNumber(entry.at)) return null;

  return { ...total, character: entry.character, at: entry.at };
}

function toCharacter(entry: unknown): CharacterDrops | null {
  if (!isRecord(entry) || !isString(entry.character)) return null;

  return {
    character: entry.character,
    lastDropAt: isFiniteNumber(entry.lastDropAt) ? entry.lastDropAt : 0,
    huntStartedAt: toId(entry.huntStartedAt),
    huntCountedMs: toId(entry.huntCountedMs) ?? 0,
    huntHeardAt: toId(entry.huntHeardAt),
    allTime: toList(entry.allTime, toTotal),
    hunt: toList(entry.hunt, toTotal),
  };
}

function toItems(stored: unknown): Record<number, DroppedItemFacts> {
  if (!isRecord(stored)) return {};

  const items: Record<number, DroppedItemFacts> = {};
  for (const [itemId, facts] of Object.entries(stored)) {
    if (!isRecord(facts) || !isRecord(facts.stats) || !isString(facts.stats.name)) continue;

    // Read as a message's item would be, so no field of the stats is ever missing.
    const stats = toItemStats({ ...facts.stats, itemId: Number(itemId) });
    if (stats) items[Number(itemId)] = { stats, npcValue: toId(facts.npcValue) };
  }

  return items;
}

/** A valid history from anything: whatever can't be read is left out. */
export function sanitizeDropHistory(stored: unknown): DropHistory {
  if (!isRecord(stored)) return emptyDropHistory();

  return {
    characters: toList(stored.characters, toCharacter),
    recent: toList(stored.recent, toRecent),
    items: toItems(stored.items),
    creatureProductIds: toList(stored.creatureProductIds, toId),
    imbuementMaterialIds: toList(stored.imbuementMaterialIds, toId),
  };
}
