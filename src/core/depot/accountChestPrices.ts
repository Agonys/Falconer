// The game's own prices and capacities, from its client: no message says them.

/** The slots the chest can have; the first ones come open. */
export const CHEST_SLOT_COUNT = 40;
const FREE_SLOT_COUNT = 4;
const SLOT_PRICE_STEP_GOLD = 20_000;
/** The gold the chest holds after each expansion, from none. */
const GOLD_CAPACITIES = [
  1e6, 5e6, 1e7, 25e6, 5e7, 1e8, 25e7, 5e8, 1e9, 25e8, 5e9, 1e10, 25e9, 5e10, 1e11,
];
const EXPANSION_PRICE_PART = 0.05;

/** What opening this slot costs; null: it's free, or there's none. */
export function chestSlotPrice(slot: number): number | null {
  if (slot <= FREE_SLOT_COUNT || slot > CHEST_SLOT_COUNT) return null;

  return SLOT_PRICE_STEP_GOLD * (slot - FREE_SLOT_COUNT) ** 2;
}

export function chestGoldCapacity(phase: number): number {
  return GOLD_CAPACITIES[Math.max(0, Math.min(GOLD_CAPACITIES.length - 1, phase))] as number;
}

/** What the expansion to `phase` costs; null: there's none. */
export function chestExpansionPrice(phase: number): number | null {
  if (phase < 1 || phase >= GOLD_CAPACITIES.length) return null;

  return Math.round(chestGoldCapacity(phase) * EXPANSION_PRICE_PART);
}
