/**
 * How minimal mode's Bestiary screen orders its monsters, chosen in its sort menu. One setting for
 * the whole app. A new category is a key here, its first direction and its value in
 * `sortBestiaryMonsters`.
 */
export const BESTIARY_SORT_LABELS = {
  nextTier: 'Next tier',
  kills: 'Kill count',
  name: 'Monster name',
  health: 'HP',
  experience: 'Experience',
} as const;

export type BestiarySortCategory = keyof typeof BESTIARY_SORT_LABELS;

export const BESTIARY_SORT_DIRECTION_LABELS = {
  ascending: 'Ascending',
  descending: 'Descending',
} as const;

export type BestiarySortDirection = keyof typeof BESTIARY_SORT_DIRECTION_LABELS;

export interface BestiarySortSettings {
  sortBy: BestiarySortCategory;
  direction: BestiarySortDirection;
  /** A heading per tier, highest first; the order is then the one inside each tier. */
  isGroupedByTier: boolean;
}

/** The direction a category starts in when it is chosen. */
export const BESTIARY_SORT_FIRST_DIRECTIONS: Record<BestiarySortCategory, BestiarySortDirection> = {
  nextTier: 'descending',
  kills: 'descending',
  name: 'ascending',
  health: 'descending',
  experience: 'descending',
};

export const DEFAULT_BESTIARY_SORT: BestiarySortSettings = {
  sortBy: 'nextTier',
  direction: BESTIARY_SORT_FIRST_DIRECTIONS.nextTier,
  isGroupedByTier: true,
};

function isCategory(value: unknown): value is BestiarySortCategory {
  return typeof value === 'string' && Object.hasOwn(BESTIARY_SORT_LABELS, value);
}

function isDirection(value: unknown): value is BestiarySortDirection {
  return typeof value === 'string' && Object.hasOwn(BESTIARY_SORT_DIRECTION_LABELS, value);
}

export function isBestiarySortSettings(value: unknown): value is BestiarySortSettings {
  const { sortBy, direction, isGroupedByTier } = Object(value) as Record<string, unknown>;

  return isCategory(sortBy) && isDirection(direction) && typeof isGroupedByTier === 'boolean';
}

/**
 * Each field that is missing or wrong gets its default. A value from when grouping was a sort of
 * its own has no `isGroupedByTier`: its direction meant something else, so none of it is kept.
 */
export function sanitizeBestiarySortSettings(stored: unknown): BestiarySortSettings {
  const { sortBy, direction, isGroupedByTier } = Object(stored) as Record<string, unknown>;
  if (typeof isGroupedByTier !== 'boolean') return DEFAULT_BESTIARY_SORT;

  return {
    sortBy: isCategory(sortBy) ? sortBy : DEFAULT_BESTIARY_SORT.sortBy,
    direction: isDirection(direction) ? direction : DEFAULT_BESTIARY_SORT.direction,
    isGroupedByTier,
  };
}
