/** The four slots by id; each keeps its own storage partition (`persist:slot-N`) whatever its tile. */
export const SLOT_IDS = ['slot-1', 'slot-2', 'slot-3', 'slot-4'] as const;

/** The slot ids in tile order: each of the four exactly once. */
export function isTileOrder(value: unknown): value is string[] {
  if (!Array.isArray(value) || value.length !== SLOT_IDS.length) return false;

  return SLOT_IDS.every((slotId) => value.includes(slotId));
}
