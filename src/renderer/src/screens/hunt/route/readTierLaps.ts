import type { HuntKillRate, HuntLaps } from '@shared/views/HuntKillRates';

/** The measured laps of a hunt, only when they were walked on this difficulty; null otherwise. */
export function readTierLaps(rate: HuntKillRate | undefined, tier: number): HuntLaps | null {
  const laps = rate?.laps;
  if (!laps || laps.count <= 0) return null;

  return laps.tier === null || laps.tier === tier ? laps : null;
}
