import type { HuntLoot, HuntMonster, HuntSummary } from '@shared/views/HuntSummary';

export interface DroppedItem extends HuntLoot {
  /** The hunts that drop it, in the game's order. */
  hunts: Array<{ id: string; name: string; face: HuntMonster | undefined }>;
}

/** Every item any hunt drops, by item id, with its rarity in the first of its hunts. */
export function indexDrops(hunts: HuntSummary[]): Map<number, DroppedItem> {
  const items = new Map<number, DroppedItem>();
  for (const { id, name, monsters, loot } of hunts) {
    for (const drop of new Map(loot.map((item) => [item.itemId, item])).values()) {
      const item = items.get(drop.itemId) ?? { ...drop, hunts: [] };
      item.hunts.push({ id, name, face: monsters[0] });
      items.set(drop.itemId, item);
    }
  }

  return items;
}
