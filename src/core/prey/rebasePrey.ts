import type { Prey } from '@core/prey/Prey';

/**
 * The prey as of `now`: the time used since it was last counted is taken off, and it counts on
 * from here while hunting.
 */
export function rebasePrey(prey: Prey, hunting: boolean, now: number): Prey {
  const usedMs = prey.countingSince === null ? 0 : now - prey.countingSince;
  const slots = prey.slots.map((slot) =>
    slot.state === 'active'
      ? { ...slot, remainingMs: Math.max(0, slot.remainingMs - usedMs) }
      : slot,
  );

  return { ...prey, slots, countingSince: hunting ? now : null };
}
