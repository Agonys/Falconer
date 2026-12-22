import type { CarriedItem, Inventory } from '@core/session/SessionState';
import type { ItemPlace } from './ItemClick';

export function findItem(inventory: Inventory, place: ItemPlace): CarriedItem | null {
  if (place.container === 'equipment') return inventory.equipment[place.slot] ?? null;

  return inventory[place.container][place.index] ?? null;
}
