/** By character id: the item ids starred in the minimal Market screen; null: Huntera Coins. */
export type MarketFavorites = Record<string, (number | null)[]>;

function isFavoriteList(value: unknown): value is (number | null)[] {
  return Array.isArray(value) && value.every((id) => id === null || Number.isInteger(id));
}

export function isMarketFavorites(value: unknown): value is MarketFavorites {
  return typeof value === 'object' && value !== null && Object.values(value).every(isFavoriteList);
}

/** The valid ones of anything stored: one bad list goes alone. */
export function sanitizeMarketFavorites(value: unknown): MarketFavorites {
  const lists = Object.entries(Object(value) as Record<string, unknown>);

  return Object.fromEntries(
    lists.filter((list): list is [string, (number | null)[]] => isFavoriteList(list[1])),
  );
}
