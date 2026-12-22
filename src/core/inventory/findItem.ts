import type { CarriedItem } from '@core/session/SessionState';
import type { ItemPlace } from './ItemClick';
import type { ItemContainers } from './ItemContainers';

export function findItem(containers: ItemContainers, place: ItemPlace): CarriedItem | null {
  if (place.container === 'equipment') return containers.equipment[place.slot] ?? null;

  return containers[place.container]?.[place.index] ?? null;
}
