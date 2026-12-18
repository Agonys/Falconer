import type { HuntSummary } from '@shared/views/HuntSummary';

/**
 * The hunts whose name, or any monster's name (the tile's "+X" ones too), has the query in it,
 * whatever the case; all of them for an empty query.
 */
export function filterHunts(hunts: HuntSummary[], query: string): HuntSummary[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return hunts;

  return hunts.filter(({ name, monsters }) =>
    [name, ...monsters.map((monster) => monster.name)].some((text) =>
      text.toLowerCase().includes(needle),
    ),
  );
}
