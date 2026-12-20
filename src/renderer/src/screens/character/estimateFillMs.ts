import type { BestiaryStage } from './bestiaryStage';

/** Counted for less, the rate is one or two pulls. */
const MIN_COUNTED_MS = 60_000;

/**
 * How long until the stage is filled at the rate `kills` came in over `countedMs`; null without
 * a rate to go by, or with nothing left to kill.
 */
export function estimateFillMs(
  stage: BestiaryStage,
  kills: number,
  countedMs: number,
): number | null {
  const left = stage.size - stage.progress;
  if (kills <= 0 || countedMs < MIN_COUNTED_MS || left <= 0) return null;

  return (left / kills) * countedMs;
}
