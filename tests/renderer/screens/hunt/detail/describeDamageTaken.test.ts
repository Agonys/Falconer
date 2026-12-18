import { describeDamageTaken } from '@renderer/screens/hunt/detail/describeDamageTaken';
import { describe, expect, it } from 'vitest';

describe('describeDamageTaken', () => {
  it('turns resistances into damage taken, every element in the game’s order', () => {
    const taken = describeDamageTaken({ fire: 40, energy: -15 });

    expect(taken.map(({ label, percent }) => `${label} ${percent}`)).toEqual([
      'Physical 100',
      'Earth 100',
      'Ice 100',
      'Death 100',
      'Fire 60',
      'Energy 115',
      'Holy 100',
      'Life Drain 100',
    ]);
  });
});
