/**
 * One hunt of the game's catalog, for minimal mode's Hunt screen: the same shape as core's
 * `HuntSummary` (src/core/session/SessionState.ts), which the window can't import.
 */
export interface HuntSummary {
  id: string;
  name: string;
  monsters: Array<{
    name: string;
    outfitId: number;
    /** Head, body, legs and feet, as the game numbers its outfit colours. */
    outfitColors: { head: number; body: number; legs: number; feet: number } | null;
  }>;
  /** The monster the game shows as the hunt's face. */
  portraitIndex: number;
  /** The player's best runs there; null without one. */
  bests: { solo: HuntRecord | null; party: HuntRecord | null };
}

export interface HuntRecord {
  experiencePerHour: number;
  /** Profit in gold; negative is a loss. */
  balancePerHour: number;
}
