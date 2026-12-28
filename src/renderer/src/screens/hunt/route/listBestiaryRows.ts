import { bestiaryStage } from '@renderer/screens/character/bestiaryStage';
import type { CharacterSheet } from '@shared/views/CharacterSheet';
import type { MonsterStats } from '@shared/views/Cyclopedia';
import type { HuntKillRate, HuntKillRates, HuntLaps } from '@shared/views/HuntKillRates';
import type { HuntRouteStop } from '@shared/views/HuntRoute';
import type { HuntMonster, HuntSummary } from '@shared/views/HuntSummary';
import { pickDefaultTier } from './pickDefaultTier';
import { readTierLaps } from './readTierLaps';

/** Counted for less, a rate is a few pulls: no estimate. */
export const MIN_RATE_MS = 5 * 60_000;

export interface BestiaryProgressStep {
  /** The stage the kills have reached; they are on the way to the next. */
  tier: number;
  /** Kills into that step, out of its size, as the game's tracker counts. */
  progress: number;
  size: number;
}

/** One monster of one hunt. */
export interface BestiaryHuntRow {
  hunt: HuntSummary;
  monster: HuntMonster;
  /** The difficulty the row's times are for; null when the hunt lists none. */
  difficulty: string | null;
  /** The average lap of the hunt on that difficulty; null: none measured. */
  lapMs: number | null;
  /** null: the monster has no bestiary count to go by. */
  step: BestiaryProgressStep | null;
  /** Rough time of killing in this hunt alone until the next stage; null without a rate. */
  inHuntMs: number | null;
  /** The whole laps that takes, when the rate is of measured laps; null otherwise. */
  laps: number | null;
  /** Rough time until then walking the whole route; null off it or while a lap is unknown. */
  onRouteMs: number | null;
}

/** The route as the laps measured it: one round of it, and each stop's laps. */
interface MeasuredRoute {
  roundMs: number;
  stops: HuntLaps[];
}

/** The monsters of a difficulty; all of the hunt's when none are said. */
function monstersOf(hunt: HuntSummary, tierIndex: number): HuntMonster[] {
  const tier = hunt.tiers.find(({ index }) => index === tierIndex);
  const found = tier?.monsterIndexes.flatMap((index) => hunt.monsters[index] ?? []) ?? [];

  return found.length > 0 ? found : hunt.monsters;
}

/** null while any stop has no lap measured on its difficulty. */
function measureRoute(stops: HuntRouteStop[], rates: HuntKillRates): MeasuredRoute | null {
  const measured = stops.flatMap(({ huntId, tier }) => {
    const laps = readTierLaps(rates[huntId], tier);

    return laps ? [laps] : [];
  });
  if (stops.length === 0 || measured.length !== stops.length) return null;

  const roundMs = measured.reduce((sum, { ms, count }) => sum + ms / count, 0);

  return { roundMs, stops: measured };
}

/**
 * From the hunt's laps measured on the row's difficulty where there are any: the laps still needed times a lap's time.
 * Else from the kills over the time spent there.
 */
function estimateInHunt(
  rate: HuntKillRate | undefined,
  measured: HuntLaps | null,
  species: string,
  left: number,
): Pick<BestiaryHuntRow, 'inHuntMs' | 'laps'> {
  const none = { inHuntMs: null, laps: null };
  if (!rate) return none;

  if (measured) {
    const perLap = (measured.kills[species] ?? 0) / measured.count;
    if (perLap <= 0) return none;

    const laps = Math.ceil(left / perLap);

    return { laps, inHuntMs: (laps * measured.ms) / measured.count };
  }

  const kills = rate.kills[species] ?? 0;
  if (rate.countedMs < MIN_RATE_MS || kills <= 0) return none;

  return { laps: null, inHuntMs: (left / kills) * rate.countedMs };
}

/** The rounds still needed, with the kills of every stop that has the monster, times a round. */
function estimateOnRoute(route: MeasuredRoute, species: string, left: number): number | null {
  const perRound = route.stops.reduce(
    (sum, { kills, count }) => sum + (kills[species] ?? 0) / count,
    0,
  );

  return perRound > 0 ? Math.ceil(left / perRound) * route.roundMs : null;
}

function toRow(
  hunt: HuntSummary,
  tierIndex: number,
  monster: HuntMonster,
  bestiary: CharacterSheet['bestiary'],
  stats: Record<string, MonsterStats>,
  rate: HuntKillRate | undefined,
  route: MeasuredRoute | null,
): BestiaryHuntRow {
  const measured = readTierLaps(rate, tierIndex);
  const row = {
    hunt,
    monster,
    difficulty: hunt.tiers.find(({ index }) => index === tierIndex)?.name ?? null,
    lapMs: measured && measured.ms / measured.count,
    step: null,
    inHuntMs: null,
    laps: null,
    onRouteMs: null,
  };
  const species = monster.bestiaryId;
  if (!bestiary || !species) return row;

  const killsRequired = stats[species]?.killsRequired ?? bestiary.killsRequired;
  if (!killsRequired) return row;

  const kills = bestiary.kills[species] ?? 0;
  const unlocked = bestiary.stages[species] ?? 0;
  const { progress, size } = bestiaryStage(kills, killsRequired, unlocked);
  const left = size - progress;
  // Each step is twice the one before, the first being `killsRequired`.
  const tier = Math.round(Math.log2(size / killsRequired));

  return {
    ...row,
    step: { tier, progress, size },
    ...estimateInHunt(rate, measured, species, left),
    onRouteMs: route && estimateOnRoute(route, species, left),
  };
}

/** The time a row is placed by: walking the route where known, else in the hunt. */
function sortTime({ onRouteMs, inHuntMs }: BestiaryHuntRow): number {
  return onRouteMs ?? inHuntMs ?? Infinity;
}

function killsLeft({ step }: BestiaryHuntRow): number {
  return step ? step.size - step.progress : Infinity;
}

/** `Infinity - Infinity` is no order: equal ones keep the game's. */
function compare(first: number, second: number): number {
  return first === second ? 0 : first - second;
}

/**
 * A row for every monster of every hunt, the shortest time to its next bestiary stage first; the
 * ones without a time after, by the kills left.
 */
export function listBestiaryRows(
  hunts: HuntSummary[],
  bestiary: CharacterSheet['bestiary'],
  stats: Record<string, MonsterStats>,
  rates: HuntKillRates,
  /** The hunts on the route, each with its difficulty; another is counted as it would be added. */
  stops: HuntRouteStop[],
): BestiaryHuntRow[] {
  const route = measureRoute(stops, rates);

  return hunts
    .flatMap((hunt) => {
      const stop = stops.find(({ huntId }) => huntId === hunt.id);
      const tierIndex = stop?.tier ?? pickDefaultTier(hunt);

      return monstersOf(hunt, tierIndex).map((monster) =>
        toRow(hunt, tierIndex, monster, bestiary, stats, rates[hunt.id], stop ? route : null),
      );
    })
    .sort(
      (first, second) =>
        compare(sortTime(first), sortTime(second)) || compare(killsLeft(first), killsLeft(second)),
    );
}
