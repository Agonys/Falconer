/** What a character was seen to kill in one hunt, over the time it was counted there. */
export interface HuntKillRate {
  countedMs: number;
  /** Kills by bestiary species (`cobraScout`). */
  kills: Record<string, number>;
  /** Whole laps measured on a hunt route; absent: none. */
  laps?: HuntLaps;
}

/** Laps of one hunt, walked from their start to their end. */
export interface HuntLaps {
  /** The difficulty they were walked on; null unsaid. */
  tier: number | null;
  count: number;
  /** All of them together. */
  ms: number;
  kills: Record<string, number>;
}

/** By hunt id; a hunt never counted has none. */
export type HuntKillRates = Record<string, HuntKillRate>;
