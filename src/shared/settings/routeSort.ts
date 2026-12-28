/**
 * How minimal mode's Route page sorts its monster table, chosen in its sort menu. One setting for
 * the whole app. A new category is a key here and its value in `sortBestiaryRows`.
 */
export const ROUTE_SORT_LABELS = {
  default: 'Default',
  lap: 'Avg. lap',
  inHunt: 'In hunt',
  onRoute: 'On route',
  killsLeft: 'Kills to next tier',
  name: 'Monster name',
} as const;

export type RouteSortCategory = keyof typeof ROUTE_SORT_LABELS;

export const ROUTE_SORT_DIRECTION_LABELS = {
  ascending: 'Ascending',
  descending: 'Descending',
} as const;

export type RouteSortDirection = keyof typeof ROUTE_SORT_DIRECTION_LABELS;

export interface RouteSortSettings {
  sortBy: RouteSortCategory;
  /** Not read by `default`, which is one fixed order. */
  direction: RouteSortDirection;
}

export const DEFAULT_ROUTE_SORT: RouteSortSettings = { sortBy: 'default', direction: 'ascending' };

function isCategory(value: unknown): value is RouteSortCategory {
  return typeof value === 'string' && Object.hasOwn(ROUTE_SORT_LABELS, value);
}

function isDirection(value: unknown): value is RouteSortDirection {
  return typeof value === 'string' && Object.hasOwn(ROUTE_SORT_DIRECTION_LABELS, value);
}

export function isRouteSortSettings(value: unknown): value is RouteSortSettings {
  const { sortBy, direction } = Object(value) as Record<string, unknown>;

  return isCategory(sortBy) && isDirection(direction);
}

/** Each field that is missing or wrong gets its default. */
export function sanitizeRouteSortSettings(stored: unknown): RouteSortSettings {
  const { sortBy, direction } = Object(stored) as Record<string, unknown>;

  return {
    sortBy: isCategory(sortBy) ? sortBy : DEFAULT_ROUTE_SORT.sortBy,
    direction: isDirection(direction) ? direction : DEFAULT_ROUTE_SORT.direction,
  };
}
