import { killsThrough } from '@renderer/screens/character/bestiaryStage';
import type { BestiaryEntry } from './bestiaryEntry';

export type StageState = 'unlocked' | 'ready' | 'current' | 'locked';

export interface ListedStage {
  number: number;
  /** Kills this stage takes by itself. */
  kills: number;
  state: StageState;
  /** What unlocking it gives. */
  rewards: string[];
}

/** Every fourth stage gives damage, the others experience. */
const DAMAGE_STAGE_EVERY = 4;
const BOSS_LOOT_STAGE = 5;
/** The game's stages have no end: up to the one that gives boss loot, or further when near it. */
const MIN_LISTED_STAGES = BOSS_LOOT_STAGE;

function findState(number: number, { tier, isReady }: BestiaryEntry): StageState {
  if (number <= tier) return 'unlocked';
  if (number > tier + 1) return 'locked';

  return isReady ? 'ready' : 'current';
}

function listRewards(number: number): string[] {
  const main = number % DAMAGE_STAGE_EVERY === 0 ? '+1% total damage' : '+1% experience';

  return number === BOSS_LOOT_STAGE ? [main, '+1% boss loot'] : [main];
}

/** A monster's stages from the first, with at least one still locked at the end. */
export function listBestiaryStages(entry: BestiaryEntry, killsRequired: number): ListedStage[] {
  const count = Math.max(MIN_LISTED_STAGES, entry.tier + 2);

  return Array.from({ length: count }, (_, index) => ({
    number: index + 1,
    kills: killsThrough(index + 1, killsRequired) - killsThrough(index, killsRequired),
    state: findState(index + 1, entry),
    rewards: listRewards(index + 1),
  }));
}
