import type { Prey, PreySlot } from '@shared/views/Prey';

/** A slot's time left at `now`: what was last counted, less what a hunt has used since. */
export function countPreyTimeLeft(prey: Prey, slot: PreySlot, now: number): number {
  const usedMs = prey.countingSince === null ? 0 : Math.max(0, now - prey.countingSince);

  return Math.max(0, slot.remainingMs - usedMs);
}
