import type {
  RouteSortCategory,
  RouteSortDirection,
  RouteSortSettings,
} from '@shared/settings/routeSort';
import type { BestiaryHuntRow } from './listBestiaryRows';

type SortedCategory = Exclude<RouteSortCategory, 'default'>;

/** What a row is placed by; null: it has none, and goes last. */
const VALUES: Record<SortedCategory, (row: BestiaryHuntRow) => number | string | null> = {
  lap: ({ lapMs }) => lapMs,
  inHunt: ({ inHuntMs }) => inHuntMs,
  onRoute: ({ onRouteMs }) => onRouteMs,
  killsLeft: ({ step }) => (step ? step.size - step.progress : null),
  name: ({ monster }) => monster.name,
};

function compare(first: number | string, second: number | string): number {
  if (typeof first === 'string') return first.localeCompare(String(second), 'en');

  return first - Number(second);
}

function sortByCategory(
  rows: BestiaryHuntRow[],
  sortBy: SortedCategory,
  direction: RouteSortDirection,
): BestiaryHuntRow[] {
  const read = VALUES[sortBy];
  const sign = direction === 'ascending' ? 1 : -1;

  return rows.toSorted((first, second) => {
    const one = read(first);
    const other = read(second);
    if (one === null || other === null) return Number(one === null) - Number(other === null);

    return sign * compare(one, other);
  });
}

/**
 * The rows of `listBestiaryRows` in the chosen order. Equal rows, and those without a value (last
 * in both directions), keep the default one. With the setting on, the rows of the running route's
 * hunts then come before the others, both groups staying in that order.
 */
export function sortBestiaryRows(
  rows: BestiaryHuntRow[],
  { sortBy, direction, isRouteOnTop }: RouteSortSettings,
  /** The hunts of the running route, by id; none while it doesn't run. */
  runningIds: ReadonlySet<string>,
): BestiaryHuntRow[] {
  const sorted = sortBy === 'default' ? rows : sortByCategory(rows, sortBy, direction);
  if (!isRouteOnTop || runningIds.size === 0) return sorted;

  const isOnRoute = ({ hunt }: BestiaryHuntRow) => runningIds.has(hunt.id);

  return [...sorted.filter(isOnRoute), ...sorted.filter((row) => !isOnRoute(row))];
}
