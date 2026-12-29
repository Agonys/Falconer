import { SLOT_IDS } from './tileOrder';

/** One of the four slots, the game's limit per person: main refuses any other. */
export function isSlotId(value: unknown): value is (typeof SLOT_IDS)[number] {
  return SLOT_IDS.some((slotId) => slotId === value);
}
