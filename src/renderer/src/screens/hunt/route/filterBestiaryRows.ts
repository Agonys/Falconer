import type { BestiaryHuntRow } from './listBestiaryRows';

/**
 * The rows whose monster's name has the query in it, whatever the case, and every row of a hunt
 * whose name does; all of them for an empty query.
 */
export function filterBestiaryRows(rows: BestiaryHuntRow[], query: string): BestiaryHuntRow[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return rows;

  return rows.filter(({ hunt, monster }) =>
    [hunt.name, monster.name].some((text) => text.toLowerCase().includes(needle)),
  );
}
