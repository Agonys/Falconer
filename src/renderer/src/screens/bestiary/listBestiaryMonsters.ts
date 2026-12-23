import type { CharacterSheet } from '@shared/views/CharacterSheet';
import type { MonsterStats } from '@shared/views/Cyclopedia';
import { type BestiaryEntry, bestiaryEntry } from './bestiaryEntry';

export interface BestiaryMonster {
  id: string;
  stats: MonsterStats;
  kills: number;
  entry: BestiaryEntry;
}

/** The Cyclopedia's monsters with the character's kills, the nearest to their next stage first. */
export function listBestiaryMonsters(
  monsters: Record<string, MonsterStats>,
  bestiary: CharacterSheet['bestiary'],
): BestiaryMonster[] {
  return Object.entries(monsters)
    .map(([id, stats]) => {
      const kills = bestiary?.kills[id] ?? 0;
      const entry = bestiaryEntry(kills, stats.killsRequired, bestiary?.stages[id] ?? 0);

      return { id, stats, kills, entry };
    })
    .sort(
      (first, second) =>
        second.entry.percent - first.entry.percent ||
        first.stats.name.localeCompare(second.stats.name),
    );
}
