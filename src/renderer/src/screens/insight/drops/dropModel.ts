import { RARITY_ORDER } from '@renderer/screens/hunt/loot/rarityOrder';
import { matchesLootFilter } from '@renderer/screens/insight/lootPresets/matchesLootFilter';
import { COIN_ITEM_IDS } from '@shared/dispatchLoot/buildDispatchRows';
import {
  type CharacterDrops,
  type DropHistory,
  type DropTotal,
  RECENT_DROPS_MS,
} from '@shared/views/DropHistory';
import type { LootRarity } from '@shared/views/HuntSummary';

/** 'session': each character's current or last hunt. */
export type DropPeriod = 'session' | 'all';

/** Whose loot and over what time. */
export interface DropScope {
  characters: readonly string[];
  period: DropPeriod;
}

/** What narrows the lists below the tiles. */
export interface DropFilters {
  /** A depot category or imbuement materials; null: all. */
  category: string | null;
  rarity: LootRarity | null;
  query: string;
}

export interface DropOwner {
  character: string;
  count: number;
}

/** One item of the table. */
export interface DropRow {
  itemId: number;
  name: string;
  /** The highest it dropped at; null: never said. */
  rarity: LootRarity | null;
  count: number;
  /** One, at the NPC price; null: no price known. */
  price: number | null;
  value: number | null;
  /** Who got it, most first. */
  owners: DropOwner[];
}

/** One item of "Latest drops". */
export interface LatestDrop extends DropRow {
  /** When the last of it came. */
  at: number;
}

export function rankOf(rarity: LootRarity | null): number {
  return rarity ? RARITY_ORDER.indexOf(rarity) : -1;
}

export function entriesOf(history: DropHistory, { characters }: DropScope): CharacterDrops[] {
  return history.characters.filter((entry) => characters.includes(entry.character));
}

export function totalsOf(entry: CharacterDrops, { period }: DropScope): DropTotal[] {
  return period === 'session' ? entry.hunt : entry.allTime;
}

/** The name shown; an item never named goes by its id. */
export function nameOf(history: DropHistory, itemId: number): string {
  return history.items[itemId]?.name ?? `Item #${itemId}`;
}

/** Whether the category and the name fit; the rarity is looked at apart. */
function matchesItem(history: DropHistory, filters: DropFilters, itemId: number): boolean {
  const facts = history.items[itemId];
  const needle = filters.query.trim().toLowerCase();
  if (needle && !nameOf(history, itemId).toLowerCase().includes(needle)) return false;

  return matchesLootFilter(itemId, filters.category, {
    slot: facts?.slot ?? undefined,
    creatureProductIds: history.creatureProductIds,
    imbuementMaterialIds: history.imbuementMaterialIds,
  });
}

interface Stack extends DropTotal {
  character: string;
  at: number;
}

/** One row per item of the stacks that pass the filters. Coins are gold, not items. */
function toRows(history: DropHistory, stacks: Stack[], filters: DropFilters): LatestDrop[] {
  const rows = new Map<number, LatestDrop>();
  for (const { itemId, rarity, count, character, at } of stacks) {
    if (COIN_ITEM_IDS.has(itemId)) continue;
    if (filters.rarity && filters.rarity !== rarity) continue;
    if (!matchesItem(history, filters, itemId)) continue;

    const price = history.items[itemId]?.price ?? null;
    const row = rows.get(itemId) ?? {
      itemId,
      name: nameOf(history, itemId),
      rarity,
      count: 0,
      price,
      value: null,
      owners: [],
      at,
    };
    row.count += count;
    row.value = price === null ? null : price * row.count;
    row.at = Math.max(row.at, at);
    if (rankOf(rarity) > rankOf(row.rarity)) row.rarity = rarity;
    const owner = row.owners.find((entry) => entry.character === character);
    if (owner) owner.count += count;
    else row.owners.push({ character, count });
    rows.set(itemId, row);
  }

  return [...rows.values()].map((row) => ({
    ...row,
    owners: row.owners.sort((first, second) => second.count - first.count),
  }));
}

/** The table, most valuable first. */
export function listDrops(history: DropHistory, scope: DropScope, filters: DropFilters): DropRow[] {
  const stacks = entriesOf(history, scope).flatMap((entry) =>
    totalsOf(entry, scope).map((total) => ({ ...total, character: entry.character, at: 0 })),
  );

  return toRows(history, stacks, filters).sort(
    (first, second) =>
      (second.value ?? 0) - (first.value ?? 0) || first.name.localeCompare(second.name),
  );
}

/** The rarity badges' counts: what each would show, the other filters kept. */
export function countByRarity(
  history: DropHistory,
  scope: DropScope,
  filters: DropFilters,
): Record<LootRarity, number> {
  const counts = { common: 0, uncommon: 0, 'semi-rare': 0, rare: 0, 'very-rare': 0 };
  for (const entry of entriesOf(history, scope)) {
    for (const { itemId, rarity, count } of totalsOf(entry, scope)) {
      if (!rarity || COIN_ITEM_IDS.has(itemId)) continue;
      if (matchesItem(history, filters, itemId)) counts[rarity] += count;
    }
  }

  return counts;
}

/** What dropped in the last minutes, the latest on top; the period doesn't narrow it. */
export function listLatestDrops(
  history: DropHistory,
  characters: readonly string[],
  filters: DropFilters,
  now: number,
): LatestDrop[] {
  const stacks = history.recent.filter(
    ({ character, at }) => characters.includes(character) && now - at < RECENT_DROPS_MS,
  );

  return toRows(history, stacks, filters).sort((first, second) => second.at - first.at);
}
