import type { LootRarity } from '@shared/views/HuntSummary';
import { RARITY_ORDER } from './rarityOrder';

export interface LootGroup<Item> {
  rarity: LootRarity;
  items: Item[];
}

/**
 * Loot in one group per rarity, common first; a rarity with nothing has none. Every entry stays,
 * as in the game's Cyclopedia: an item listed twice (two rolls of gold coins) is there twice.
 */
export function groupLoot<Item extends { rarity: LootRarity }>(loot: Item[]): LootGroup<Item>[] {
  return RARITY_ORDER.map((rarity) => ({
    rarity,
    items: loot.filter((item) => item.rarity === rarity),
  })).filter(({ items }) => items.length > 0);
}
