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
    const [health, mana, experience, stamina] = buildCharacterBars(STATS, 8, null, 0);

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

  it('has a magic shield on the mana bar only while it lasts', () => {
    const shield = { percent: 30, endsAt: 5_000 };
    const manaAt = (now: number) => buildCharacterBars(STATS, 8, shield, now)[1];

    expect(manaAt(4_999).shieldPercent).toBe(30);
    expect(manaAt(5_000).shieldPercent).toBeUndefined();
    expect(buildCharacterBars(STATS, 8, null, 0)[1].shieldPercent).toBeUndefined();
  });

  it('leaves out what the game has not said yet', () => {
    const unsaid = { ...STATS, experience: null, staminaMinutes: null };

    expect(buildCharacterBars(unsaid, null, null, 0).map((bar) => bar.label)).toEqual([
      'Health',
      'Mana',
    ]);
  });
});
