import type { RouteSortCategory, RouteSortSettings } from '@shared/settings/routeSort';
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

/**
 * The rows of `listBestiaryRows` in the chosen order. Equal rows, and those without a value (last
 * in both directions), keep the default one.
 */
export function sortBestiaryRows(
  rows: BestiaryHuntRow[],
  { sortBy, direction }: RouteSortSettings,
): BestiaryHuntRow[] {
  if (sortBy === 'default') return rows;

  const read = VALUES[sortBy];
  const sign = direction === 'ascending' ? 1 : -1;

  return rows.toSorted((first, second) => {
    const one = read(first);
    const other = read(second);
    if (one === null || other === null) return Number(one === null) - Number(other === null);

    return sign * compare(one, other);
  });
}
