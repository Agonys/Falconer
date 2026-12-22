import type { HuntSummary } from '@shared/views/HuntSummary';

/** The page's list: the character's current hunt, its favourites, then the rest, each once. */
export function orderHunts(
  hunts: HuntSummary[],
  currentId: string | null,
  favoriteIds: readonly string[],
): HuntSummary[] {
  const rank = ({ id }: HuntSummary): number => {
    if (id === currentId) return 0;

    return favoriteIds.includes(id) ? 1 : 2;
  };

  return hunts.toSorted((first, second) => rank(first) - rank(second));
}
