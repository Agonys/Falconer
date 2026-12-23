import type { Boss } from '@shared/views/Bosstiary';

const TOP_COUNT = 3;

/** The three bosses killed most (none never killed), then the others, most kills first. */
export function rankBosses(bosses: Boss[]): { top: Boss[]; others: Boss[] } {
  const ranked = bosses.toSorted(
    (first, second) => second.kills - first.kills || first.name.localeCompare(second.name),
  );
  const top = ranked.slice(0, TOP_COUNT).filter(({ kills }) => kills > 0);

  return { top, others: ranked.slice(top.length) };
}
