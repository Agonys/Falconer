import type { DropHistory } from '@shared/views/DropHistory';

export function emptyDropHistory(): DropHistory {
  return {
    characters: [],
    recent: [],
    items: {},
    creatureProductIds: [],
    imbuementMaterialIds: [],
  };
}
