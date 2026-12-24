const GOLD_PER_KILL_EXPERIENCE = 0.05;
const MIN_EXPERIENCE = 40;
const COST_STEP = 100;

/**
 * The gold that unlocks a monster's stage after `tier`, as the game's Cyclopedia works it out: the
 * game sends no price. `tier` 1 unlocks stage 2.
 */
export function bestiaryUnlockCost(
  killsRequired: number,
  experience: number,
  tier: number,
): number {
  const stageKills = killsRequired * 2 ** Math.max(1, tier);
  const gold = stageKills * Math.max(MIN_EXPERIENCE, experience) * GOLD_PER_KILL_EXPERIENCE;

  return Math.max(COST_STEP, Math.round(gold / COST_STEP) * COST_STEP);
}
