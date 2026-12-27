import { bestiaryStage } from '@renderer/screens/character/bestiaryStage';
import type { CharacterSheet } from '@shared/views/CharacterSheet';
import type { MonsterStats } from '@shared/views/Cyclopedia';
import type { HuntKillRate, HuntKillRates } from '@shared/views/HuntKillRates';
import type { HuntMonster, HuntSummary } from '@shared/views/HuntSummary';
import { pickDefaultTier } from './pickDefaultTier';

/** Counted for less, a rate is a few pulls: no estimate. */
export const MIN_RATE_MS = 5 * 60_000;

export interface MonsterKillsLeft {
  name: string;
  /** Kills to the next bestiary stage its count hasn't reached. */
  left: number;
  /** Rough time to kill those at the character's own rate in this hunt; null without one. */
  timeMs: number | null;
}

export interface RankedHunt {
  hunt: HuntSummary;
  monsters: MonsterKillsLeft[];
  /** All of `monsters` together; null when nothing can be counted. */
  killsLeft: number | null;
  /** Rough time until every one of `monsters` got there; null while any has no rate. */
  timeMs: number | null;
}

/** The monsters of the difficulty the hunt would be added with; all of them when none are said. */
function monstersOf(hunt: HuntSummary): HuntMonster[] {
  const tier = hunt.tiers.find(({ index }) => index === pickDefaultTier(hunt));
  const found = tier?.monsterIndexes.flatMap((index) => hunt.monsters[index] ?? []) ?? [];

  return found.length > 0 ? found : hunt.monsters;
}

function estimateMs(rate: HuntKillRate | undefined, species: string, left: number): number | null {
  const kills = rate?.kills[species] ?? 0;
  if (!rate || rate.countedMs < MIN_RATE_MS || kills <= 0) return null;

  return (left / kills) * rate.countedMs;
}

function countKillsLeft(
  hunt: HuntSummary,
  bestiary: CharacterSheet['bestiary'],
  stats: Record<string, MonsterStats>,
  rate: HuntKillRate | undefined,
): MonsterKillsLeft[] {
  const counted = new Map<string, MonsterKillsLeft>();
  for (const { bestiaryId, name } of monstersOf(hunt)) {
    if (!bestiary || !bestiaryId) continue;

    const killsRequired = stats[bestiaryId]?.killsRequired ?? bestiary.killsRequired;
    if (!killsRequired) continue;

    const kills = bestiary.kills[bestiaryId] ?? 0;
    const stage = bestiaryStage(kills, killsRequired, bestiary.stages[bestiaryId] ?? 0);
    const left = stage.size - stage.progress;
    counted.set(bestiaryId, { name, left, timeMs: estimateMs(rate, bestiaryId, left) });
  }

  return [...counted.values()];
}

/**
 * The hunts by the kills left to take each of their monsters to its next bestiary stage, fewest
 * first; those with nothing to count last. Equal ones keep the game's order. The times don't
 * order them: most hunts have none.
 */
export function rankBestiaryHunts(
  hunts: HuntSummary[],
  bestiary: CharacterSheet['bestiary'],
  stats: Record<string, MonsterStats>,
  rates: HuntKillRates,
): RankedHunt[] {
  return hunts
    .map((hunt) => {
      const monsters = countKillsLeft(hunt, bestiary, stats, rates[hunt.id]);
      const total = monsters.reduce((sum, { left }) => sum + left, 0);

      const times = monsters.flatMap(({ timeMs }) => timeMs ?? []);
      // All die at once while hunting: the slowest one is the hunt's.
      const isTimed = monsters.length > 0 && times.length === monsters.length;

      return {
        hunt,
        monsters,
        killsLeft: monsters.length > 0 ? total : null,
        timeMs: isTimed ? Math.max(...times) : null,
      };
    })
    .sort((first, second) => (first.killsLeft ?? Infinity) - (second.killsLeft ?? Infinity));
}
