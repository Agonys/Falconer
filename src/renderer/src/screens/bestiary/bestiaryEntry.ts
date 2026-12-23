import { killsThrough } from '@renderer/screens/character/bestiaryStage';

export interface BestiaryEntry {
  /** Stages unlocked: the first by killing, each one past it in the game, for gold. */
  tier: number;
  /** Kills towards the next stage to unlock; past `size` once it is complete. */
  progress: number;
  size: number;
  /** The kills are done and the stage waits to be unlocked. */
  isReady: boolean;
  /** Up to 100. */
  percent: number;
}

/**
 * As the game's Cyclopedia counts an entry: always the stage after the last one unlocked, even
 * when the kills are already past it (its tracker, and `bestiaryStage`, go on to the next).
 */
export function bestiaryEntry(
  kills: number,
  killsRequired: number,
  unlocked: number,
): BestiaryEntry {
  if (killsRequired <= 0) return { tier: 0, progress: 0, size: 0, isReady: false, percent: 0 };

  const tier = kills >= killsRequired ? unlocked + 1 : 0;
  const start = killsThrough(tier, killsRequired);
  const size = killsThrough(tier + 1, killsRequired) - start;
  const progress = Math.max(0, kills - start);

  return {
    tier,
    progress,
    size,
    isReady: progress >= size,
    percent: Math.min(100, (progress / size) * 100),
  };
}
