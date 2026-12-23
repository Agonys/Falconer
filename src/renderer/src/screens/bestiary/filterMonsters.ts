import type { BestiaryMonster } from './listBestiaryMonsters';

/** The monsters of the category (null: any) whose name has the query in it, whatever the case. */
export function filterMonsters(
  monsters: BestiaryMonster[],
  category: string | null,
  query: string,
): BestiaryMonster[] {
  const needle = query.trim().toLowerCase();

  return monsters.filter(
    ({ stats }) =>
      (category === null || stats.bestiaryClass === category) &&
      stats.name.toLowerCase().includes(needle),
  );
}
