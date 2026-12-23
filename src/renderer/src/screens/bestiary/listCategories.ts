import type { BestiaryMonster } from './listBestiaryMonsters';

export interface BestiaryCategory {
  /** `Undead`. */
  name: string;
  count: number;
}

/** The monsters' classes by name, with how many monsters each has. */
export function listCategories(monsters: BestiaryMonster[]): BestiaryCategory[] {
  const counts = new Map<string, number>();
  for (const { stats } of monsters) {
    if (stats.bestiaryClass) {
      counts.set(stats.bestiaryClass, (counts.get(stats.bestiaryClass) ?? 0) + 1);
    }
  }

  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((first, second) => first.name.localeCompare(second.name));
}
