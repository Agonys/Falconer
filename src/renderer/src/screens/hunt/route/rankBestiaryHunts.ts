import { bestiaryStage } from '@renderer/screens/character/bestiaryStage';
import type { CharacterSheet } from '@shared/views/CharacterSheet';
import type { MonsterStats } from '@shared/views/Cyclopedia';
import type { HuntMonster, HuntSummary } from '@shared/views/HuntSummary';
import { pickDefaultTier } from './pickDefaultTier';

export interface MonsterKillsLeft {
  name: string;
  /** Kills to the next bestiary stage its count hasn't reached. */
  left: number;
}

export interface RankedHunt {
  hunt: HuntSummary;
  monsters: MonsterKillsLeft[];
  /** All of `monsters` together; null when nothing can be counted. */
  killsLeft: number | null;
}

/** The monsters of the difficulty the hunt would be added with; all of them when none are said. */
function monstersOf(hunt: HuntSummary): HuntMonster[] {
  const tier = hunt.tiers.find(({ index }) => index === pickDefaultTier(hunt));
  const found = tier?.monsterIndexes.flatMap((index) => hunt.monsters[index] ?? []) ?? [];

  return found.length > 0 ? found : hunt.monsters;
}

function countKillsLeft(
  hunt: HuntSummary,
  bestiary: CharacterSheet['bestiary'],
  stats: Record<string, MonsterStats>,
): MonsterKillsLeft[] {
  const counted = new Map<string, MonsterKillsLeft>();
  for (const { bestiaryId, name } of monstersOf(hunt)) {
    if (!bestiary || !bestiaryId) continue;

    const killsRequired = stats[bestiaryId]?.killsRequired ?? bestiary.killsRequired;
    if (!killsRequired) continue;

    const kills = bestiary.kills[bestiaryId] ?? 0;
    const stage = bestiaryStage(kills, killsRequired, bestiary.stages[bestiaryId] ?? 0);
    counted.set(bestiaryId, { name, left: stage.size - stage.progress });
  }

  return [...counted.values()];
}

/**
 * The hunts by the kills left to take each of their monsters to its next bestiary stage, fewest
 * first; those with nothing to count last. Equal ones keep the game's order. It says nothing of
 * time: the game tells no kill rate of a hunt.
 */
export function rankBestiaryHunts(
  hunts: HuntSummary[],
  bestiary: CharacterSheet['bestiary'],
  stats: Record<string, MonsterStats>,
): RankedHunt[] {
  return hunts
    .map((hunt) => {
      const monsters = countKillsLeft(hunt, bestiary, stats);
      const total = monsters.reduce((sum, { left }) => sum + left, 0);

      return { hunt, monsters, killsLeft: monsters.length > 0 ? total : null };
    })
    .sort((first, second) => (first.killsLeft ?? Infinity) - (second.killsLeft ?? Infinity));
}
