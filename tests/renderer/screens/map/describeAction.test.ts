import { describeCost, describeRequirements } from '@renderer/screens/map/skills/describeAction';
import { describe, expect, it } from 'vitest';

describe('describeAction', () => {
  it('writes the lines as the game’s dialog does', () => {
    const action = {
      id: 'made-up',
      kind: 'spell' as const,
      name: 'Made up',
      mana: 230,
      cooldownMs: 22000,
      vocations: ['druid'],
      level: 300,
      magicLevel: 0,
      wheel: 'blue',
    };

    expect(describeCost(action)).toBe('230 mana · 22s');
    expect(describeRequirements(action)).toBe(
      'Druid only, level 300+, Wheel of Destiny: Blue stage 1',
    );
    expect(describeRequirements({ id: 'x', kind: 'rune', name: 'X' })).toBe('');
  });
});
