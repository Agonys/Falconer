import type { Slot } from '@renderer/types/slot';

/** An account that is logged in but has no character in game; override only what the test is about. */
export function buildSlot(overrides: Partial<Slot> = {}): Slot {
  return {
    id: 'slot-1',
    character: null,
    isLoggedIn: true,
    rememberedName: null,
    isSitePageOpen: false,
    ...overrides,
  };
}
