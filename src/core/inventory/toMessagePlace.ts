import type { ItemPlace } from './ItemClick';

/** A place as the game's messages say it: in the depot, with the item that lies there. */
export function toMessagePlace(
  place: ItemPlace,
  uid: number | undefined,
): ItemPlace & { uid?: number } {
  return place.container === 'depot' && uid !== undefined ? { ...place, uid } : place;
}
