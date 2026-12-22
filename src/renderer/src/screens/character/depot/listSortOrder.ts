import { DEPOT_SORT_CATEGORIES } from '@shared/views/depotSortCategories';

/** The order last sorted by, then the categories it doesn't say. */
export function listSortOrder(saved: readonly string[]): string[] {
  const known = DEPOT_SORT_CATEGORIES.map(({ key }) => key);
  const kept = saved.filter((key) => known.includes(key));

  return [...kept, ...known.filter((key) => !kept.includes(key))];
}

/** The order with one category moved to `index`; past an end, to that end. */
export function moveCategory(order: readonly string[], key: string, index: number): string[] {
  const others = order.filter((other) => other !== key);
  if (others.length === order.length) return others;

  others.splice(Math.max(0, index), 0, key);

  return others;
}

/** Where a dragged row goes: after every other row whose middle is above the pointer. */
export function findDropIndex(otherMiddles: readonly number[], y: number): number {
  return otherMiddles.filter((middle) => middle < y).length;
}
