import { buildStaticCharacterBars } from '@renderer/screens/character/buildStaticCharacterBars';
import { describe, expect, it } from 'vitest';

describe('buildStaticCharacterBars', () => {
  it('has all four bars before the game said anything', () => {
    const bars = buildStaticCharacterBars([]);

    expect(bars.map(({ label }) => label)).toEqual(['Health', 'Mana', 'Next level', 'Stamina']);
    expect(bars.map(({ percent }) => percent)).toEqual([0, 0, 0, 0]);
    expect(bars[2].parts).toEqual({ amounts: '— / —', percent: '—' });
  });

  it('keeps a known bar in its place', () => {
    const stamina = { label: 'Stamina', color: 'bg-stamina', percent: 50, value: '6:00 / 12:00' };

    expect(buildStaticCharacterBars([stamina])[3]).toBe(stamina);
  });
});
