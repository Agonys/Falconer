import type { DropRow } from './dropModel';

export type DropSortColumn = 'name' | 'count' | 'price' | 'value';

export interface DropSort {
  column: DropSortColumn;
  isAscending: boolean;
}

export const DEFAULT_DROP_SORT: DropSort = { column: 'value', isAscending: false };

/** The sort after a click: the same column turns round; a new one starts A–Z or highest first. */
export function nextDropSort(sort: DropSort, column: DropSortColumn): DropSort {
  if (sort.column === column) return { column, isAscending: !sort.isAscending };

  return { column, isAscending: column === 'name' };
}

/** The rows in the chosen order. Unknown prices stay last either way; ties go by name. */
export function sortDrops(rows: readonly DropRow[], { column, isAscending }: DropSort): DropRow[] {
  const direction = isAscending ? 1 : -1;
  const byName = (first: DropRow, second: DropRow): number => first.name.localeCompare(second.name);
  if (column === 'name') {
    return [...rows].sort((first, second) => direction * byName(first, second));
  }

  return [...rows].sort((first, second) => {
    const left = first[column];
    const right = second[column];
    if (left === null || right === null) {
      return Number(left === null) - Number(right === null) || byName(first, second);
    }

    return direction * (left - right) || byName(first, second);
  });
}
