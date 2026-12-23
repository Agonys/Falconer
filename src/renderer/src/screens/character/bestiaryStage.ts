export interface BestiaryStage {
  /** Stages done: the first by killing, each one past it unlocked in the game. */
  tier: number;
  /** Kills into the stage the count has reached, out of its size. */
  progress: number;
  size: number;
}

/** A stage takes twice the kills of the one before: all up to stage n take `first × (2ⁿ − 1)`. */
export function killsThrough(stage: number, killsRequired: number): number {
  return killsRequired * (2 ** stage - 1);
}

/**
 * As the game's own tracker counts it: the tier is what's unlocked, while the progress is of the
 * stage the kills have reached, which may be further (kills count past a stage left locked).
 */
export function bestiaryStage(
  kills: number,
  killsRequired: number,
  unlocked: number,
): BestiaryStage {
  if (killsRequired <= 0) return { tier: 0, progress: 0, size: 0 };

  const tier = kills >= killsRequired ? unlocked + 1 : 0;
  let stage = tier;
  while (stage > 0 && kills >= killsThrough(stage + 1, killsRequired)) stage += 1;
  const start = killsThrough(stage, killsRequired);

  return {
    tier,
    progress: Math.max(0, kills - start),
    size: killsThrough(stage + 1, killsRequired) - start,
  };
}
