import type { MarketSummary } from '@shared/views/Market';
import type { AuctionSelection } from '@shared/workspace/MarketSpots';

/** How many of the picked thing the character has; null: coins, before the game said. */
export function findOwned(
  { itemId, tier }: AuctionSelection,
  summary: MarketSummary,
  coins: number | null,
): number | null {
  if (itemId === null) return coins;

  const count = tier === 0 ? summary.ownedCounts[itemId] : summary.ownedTiers[`${itemId}:${tier}`];

  return count ?? 0;
}
