import type { BestiarySortCategory, BestiarySortSettings } from '@shared/settings/bestiarySort';
import type { BestiaryMonster } from './listBestiaryMonsters';

/** What a monster is placed by. */
const VALUES: Record<BestiarySortCategory, (monster: BestiaryMonster) => number | string> = {
  nextTier: ({ entry }) => entry.percent,
  kills: ({ kills }) => kills,
  name: ({ stats }) => stats.name,
  health: ({ stats }) => stats.maxHealth,
  experience: ({ stats }) => stats.experience,
};

function compare(first: number | string, second: number | string): number {
  if (typeof first === 'string') return first.localeCompare(String(second), 'en');

  return first - Number(second);
}

/**
 * The monsters of `listBestiaryMonsters` in the chosen order, grouped or not. Equal ones keep that
 * list's order, nearest to the next stage first.
 */
export function sortBestiaryMonsters(
  monsters: BestiaryMonster[],
  { sortBy, direction }: Pick<BestiarySortSettings, 'sortBy' | 'direction'>,
): BestiaryMonster[] {
  const read = VALUES[sortBy];
  const sign = direction === 'ascending' ? 1 : -1;

  return monsters.toSorted((first, second) => sign * compare(read(first), read(second)));
}
