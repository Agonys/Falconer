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
  /** Kills into the stage the count has reached, out of its size, as the game's tracker says. */
  progress: number;
  size: number;
  /** Kills to the next bestiary stage its count hasn't reached. */
  left: number;
  /** Rough time to kill those at the character's own rate in this hunt; null without one. */
  timeMs: number | null;
  /** The whole laps that takes, when the rate is of measured laps; null otherwise. */
  laps: number | null;
}

export interface RankedHunt {
  hunt: HuntSummary;
  monsters: MonsterKillsLeft[];
  /** All of `monsters` together; null when nothing can be counted. */
  killsLeft: number | null;
  /** Rough time until every one of `monsters` got there; null while any has no rate. */
  timeMs: number | null;
  /** The laps of this hunt until then; null without measured laps. */
  laps: number | null;
}

/** The monsters of a difficulty; all of the hunt's when none are said. */
function monstersOf(hunt: HuntSummary, tierIndex: number): HuntMonster[] {
  const tier = hunt.tiers.find(({ index }) => index === tierIndex);
  const found = tier?.monsterIndexes.flatMap((index) => hunt.monsters[index] ?? []) ?? [];

  return found.length > 0 ? found : hunt.monsters;
}

/**
 * From the hunt's measured laps where there are any: the laps still needed times a lap's time.
 * Else from the kills over the time spent there.
 */
function estimate(
  rate: HuntKillRate | undefined,
  species: string,
  left: number,
): Pick<MonsterKillsLeft, 'timeMs' | 'laps'> {
  const none = { timeMs: null, laps: null };
  if (!rate) return none;

  if (rate.laps) {
    const perLap = (rate.laps.kills[species] ?? 0) / rate.laps.count;
    if (perLap <= 0) return none;

    const laps = Math.ceil(left / perLap);

    return { laps, timeMs: (laps * rate.laps.ms) / rate.laps.count };
  }

  const kills = rate.kills[species] ?? 0;
  if (rate.countedMs < MIN_RATE_MS || kills <= 0) return none;

  return { laps: null, timeMs: (left / kills) * rate.countedMs };
}

function countKillsLeft(
  hunt: HuntSummary,
  bestiary: CharacterSheet['bestiary'],
  stats: Record<string, MonsterStats>,
  rate: HuntKillRate | undefined,
  tierIndex: number,
): MonsterKillsLeft[] {
  const counted = new Map<string, MonsterKillsLeft>();
  for (const { bestiaryId, name } of monstersOf(hunt, tierIndex)) {
    if (!bestiary || !bestiaryId) continue;

    const killsRequired = stats[bestiaryId]?.killsRequired ?? bestiary.killsRequired;
    if (!killsRequired) continue;

    const kills = bestiary.kills[bestiaryId] ?? 0;
    const stage = bestiaryStage(kills, killsRequired, bestiary.stages[bestiaryId] ?? 0);
    const { progress, size } = stage;
    const left = size - progress;
    const estimated = estimate(rate, bestiaryId, left);
    counted.set(bestiaryId, { name, progress, size, left, ...estimated });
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
  /** The difficulty of each hunt on the route; another is counted as it would be added. */
  routeTiers: ReadonlyMap<string, number> = new Map(),
): RankedHunt[] {
  return hunts
    .map((hunt) => {
      const tierIndex = routeTiers.get(hunt.id) ?? pickDefaultTier(hunt);
      const monsters = countKillsLeft(hunt, bestiary, stats, rates[hunt.id], tierIndex);
      const total = monsters.reduce((sum, { left }) => sum + left, 0);

      const times = monsters.flatMap(({ timeMs }) => timeMs ?? []);
      // All die at once while hunting: the slowest one is the hunt's.
      const isTimed = monsters.length > 0 && times.length === monsters.length;

      return {
        hunt,
        monsters,
        killsLeft: monsters.length > 0 ? total : null,
        timeMs: isTimed ? Math.max(...times) : null,
        laps:
          isTimed && rates[hunt.id]?.laps
            ? Math.max(...monsters.map(({ laps }) => laps ?? 0))
            : null,
      };
    })
    .sort((first, second) => (first.killsLeft ?? Infinity) - (second.killsLeft ?? Infinity));
}
