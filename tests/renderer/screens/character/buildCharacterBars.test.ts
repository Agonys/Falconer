import { buildCharacterBars } from '@renderer/screens/character/buildCharacterBars';
import type { CharacterStats } from '@shared/views/GameViewCharacter';
import { describe, expect, it } from 'vitest';

const STATS: CharacterStats = {
  health: 50,
  maxHealth: 200,
  mana: 30,
  maxMana: 0,
  experience: 999,
  experienceNeeded: 1000,
  staminaMinutes: 179,
  isStaminaDraining: false,
  hasTwitchStamina: true,
  capacity: null,
  freeCapacity: null,
};

describe('buildCharacterBars', () => {
  it('shows health, mana, experience and stamina', () => {
    const [health, mana, experience, stamina] = buildCharacterBars(STATS, 8);

    expect(health).toMatchObject({ label: 'Health', percent: 25, value: '50 / 200' });
    expect(mana).toMatchObject({ label: 'Mana', percent: 0 });
    expect(experience.label).toBe('Level 8 → 9');
    expect(experience.value).toContain('(99.9%)');
    expect(stamina).toMatchObject({
      label: 'Stamina (not draining)',
      value: '2:59 / 12:00',
      isLow: true,
      hasTwitchBonus: true,
    });
  });

  it('leaves out what the game has not said yet', () => {
    const unsaid = { ...STATS, experience: null, staminaMinutes: null };

    expect(buildCharacterBars(unsaid, null).map((bar) => bar.label)).toEqual(['Health', 'Mana']);
  });
});
