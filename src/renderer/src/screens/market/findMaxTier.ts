import type { ItemStats } from '@shared/views/Cyclopedia';

/** The forge's last tier by classification, as the game's list of the auction house has it. */
const MAX_TIER_BY_CLASSIFICATION = [0, 2, 3, 4, 10];
const TIERED_SLOTS = new Set(['weapon', 'armor', 'helmet', 'legs']);

export function findMaxTier({ slot, classification }: ItemStats): number {
  if (!slot || !TIERED_SLOTS.has(slot)) return 0;

  return MAX_TIER_BY_CLASSIFICATION[classification] ?? 0;
}
