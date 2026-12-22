import type { HuntSummary } from '@shared/views/HuntSummary';

/** The favourites among `hunts`, in their order: what the list repeats at its top. */
export function pickFavouriteHunts(hunts: HuntSummary[], favoriteIds: string[]): HuntSummary[] {
  return hunts.filter((hunt) => favoriteIds.includes(hunt.id));
}
