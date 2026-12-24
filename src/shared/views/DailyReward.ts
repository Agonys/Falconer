// The window's copy of `@core/dailyReward`: core and shared import nothing from each other.

/** How long a claim waits for `daily-reward-claimed` before another click may send one. */
export const CLAIM_WAIT_MS = 5000;

export interface DailyRewardChoice {
  itemId: number;
  name: string;
  /** For the character's vocation. */
  recommended: boolean;
}
