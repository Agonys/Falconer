import type { ItemContainers } from '@renderer/screens/character/ItemContainers';

/** How many of each kind the backpack and the satchel hold. */
export function countCarried({ backpack, satchel }: ItemContainers): Record<number, number> {
  const counts: Record<number, number> = {};

  for (const item of [...backpack, ...satchel]) {
    if (item) counts[item.kindId] = (counts[item.kindId] ?? 0) + item.count;
  }

  return counts;
}
