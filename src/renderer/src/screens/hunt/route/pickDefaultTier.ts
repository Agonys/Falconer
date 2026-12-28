import type { HuntSummary } from '@shared/views/HuntSummary';

/** The difficulty a hunt joins a route with, as in the game: the last one open. */
export function pickDefaultTier(hunt: HuntSummary): number {
  return hunt.tiers.findLast((tier) => !tier.isClosed)?.index ?? 0;
}
