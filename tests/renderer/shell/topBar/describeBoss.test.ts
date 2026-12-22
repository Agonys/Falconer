import { describeBoss } from '@renderer/shell/topBar/describeBoss';
import { describe, expect, it } from 'vitest';

const boss = { name: 'Jaul', healthPercent: 62, endsAt: 1_752_000, isDefeated: false };

describe('describeBoss', () => {
  it('shows the health and the time left', () => {
    expect(describeBoss(boss, 0)).toBe('Boss 62% · 29:12');
  });

  it('leaves out a time not said', () => {
    expect(describeBoss({ ...boss, endsAt: null }, 0)).toBe('Boss 62%');
  });

  it('says where the character is without a fight', () => {
    expect(describeBoss({ ...boss, healthPercent: null }, 0)).toBe('Boss room');
    expect(describeBoss({ ...boss, isDefeated: true }, 0)).toBe('Boss defeated');
  });
});
