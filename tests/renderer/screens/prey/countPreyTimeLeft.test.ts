import { countPreyTimeLeft } from '@renderer/screens/prey/countPreyTimeLeft';
import type { Prey, PreySlot } from '@shared/views/Prey';
import { describe, expect, it } from 'vitest';

const slot = { remainingMs: 60_000 } as PreySlot;

function buildPrey(countingSince: number | null): Prey {
  return { countingSince } as Prey;
}

describe('countPreyTimeLeft', () => {
  it('stands still off a hunt', () => {
    expect(countPreyTimeLeft(buildPrey(null), slot, 500_000)).toBe(60_000);
  });

  it('takes off what a hunt has used, down to zero', () => {
    expect(countPreyTimeLeft(buildPrey(1000), slot, 11_000)).toBe(50_000);
    expect(countPreyTimeLeft(buildPrey(1000), slot, 900_000)).toBe(0);
  });

  it('adds nothing when the clock is behind the count', () => {
    expect(countPreyTimeLeft(buildPrey(5000), slot, 1000)).toBe(60_000);
  });
});
