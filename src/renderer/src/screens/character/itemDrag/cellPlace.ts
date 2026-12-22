import type { ItemPlace } from '@shared/views/ItemClick';

/**
 * Where a cell is: a place of an item or, in the account chest, the pile at `index` (-1: the
 * chest's panel around its cells).
 */
export type CellPlace = ItemPlace | { container: 'chest'; index: number };

/** A cell's `data-item-place`: `backpack 12`, `equipment ring`, `chest 3`. */
export function writePlace(place: CellPlace): string {
  return `${place.container} ${place.container === 'equipment' ? place.slot : place.index}`;
}

export function readPlace(text: string | undefined): CellPlace | null {
  const [container, position] = text?.split(' ') ?? [];
  if (!position) return null;
  if (container === 'equipment') return { container, slot: position };
  if (
    container !== 'backpack' &&
    container !== 'satchel' &&
    container !== 'depot' &&
    container !== 'chest'
  )
    return null;

  return { container, index: Number(position) };
}
