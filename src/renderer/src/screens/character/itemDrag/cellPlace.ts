import type { ItemPlace } from '@shared/views/ItemClick';

/** A cell's `data-item-place`: `backpack 12`, `equipment ring`. */
export function writePlace(place: ItemPlace): string {
  return `${place.container} ${place.container === 'equipment' ? place.slot : place.index}`;
}

export function readPlace(text: string | undefined): ItemPlace | null {
  const [container, position] = text?.split(' ') ?? [];
  if (!position) return null;
  if (container === 'equipment') return { container, slot: position };
  if (container !== 'backpack' && container !== 'satchel' && container !== 'depot') return null;

  return { container, index: Number(position) };
}
