import type { BestiaryMonster } from './listBestiaryMonsters';

export interface TierGroup {
  tier: number;
  monsters: BestiaryMonster[];
}

/** The monsters of each tier, tiers and monsters in the order given. */
export function groupByTier(monsters: BestiaryMonster[]): TierGroup[] {
  const groups = new Map<number, BestiaryMonster[]>();
  for (const monster of monsters) {
    const group = groups.get(monster.entry.tier);
    if (group) group.push(monster);
    else groups.set(monster.entry.tier, [monster]);
  }

  return Array.from(groups, ([tier, grouped]) => ({ tier, monsters: grouped }));
}
