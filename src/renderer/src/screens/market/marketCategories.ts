/**
 * The auction house's names of the category numbers in `market-items`: the game's page has them
 * built in, no message says them. A number not here is shown as `Category 26`.
 */
const CATEGORY_NAMES: Record<number, string> = {
  1: 'Armors',
  2: 'Amulets',
  3: 'Boots',
  4: 'Containers',
  5: 'Decoration',
  6: 'Food',
  7: 'Helmets & Hats',
  8: 'Legs',
  9: 'Others',
  10: 'Potions',
  11: 'Rings',
  12: 'Runes',
  13: 'Shields',
  14: 'Tools',
  15: 'Valuables',
  17: 'Axes',
  18: 'Clubs',
  19: 'Distance Weapons',
  20: 'Swords',
  21: 'Wands & Rods',
  24: 'Creature Products',
  25: 'Quivers',
};

/**
 * The item whose picture the game's page draws for each category, built in too. A category not
 * here gets its first item's.
 */
const CATEGORY_ITEM_IDS: Record<number, number> = {
  1: 3357,
  2: 3057,
  3: 3552,
  4: 2854,
  5: 2876,
  6: 3607,
  7: 3351,
  8: 3557,
  9: 2920,
  10: 266,
  11: 3049,
  12: 3155,
  13: 3410,
  14: 3003,
  15: 3043,
  16: 3447,
  17: 3274,
  18: 3270,
  19: 3350,
  20: 3264,
  21: 3074,
  24: 5897,
  25: 35562,
};

/** The picture the game draws for all of them: a gold coin. */
export const ALL_CATEGORIES_ITEM_ID = 3031;

export interface MarketCategory {
  id: number;
  name: string;
  count: number;
  /** Whose picture stands for the category. */
  iconItemId: number;
}

export function nameMarketCategory(id: number): string {
  return CATEGORY_NAMES[id] ?? `Category ${id}`;
}

/** The categories that have items, by name, each with how many. */
export function listMarketCategories(
  items: { itemId: number; category: number }[],
): MarketCategory[] {
  const found = new Map<number, MarketCategory>();
  for (const { itemId, category: id } of items) {
    const category = found.get(id);
    if (category) category.count += 1;
    else {
      const iconItemId = CATEGORY_ITEM_IDS[id] ?? itemId;
      found.set(id, { id, name: nameMarketCategory(id), count: 1, iconItemId });
    }
  }

  return [...found.values()].toSorted((a, b) => a.name.localeCompare(b.name));
}
