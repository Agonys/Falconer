import { describeBossState } from '@renderer/screens/adventures/describeBossState';
import type { DailyBoss } from '@shared/views/DailyBosses';
import { describe, expect, it } from 'vitest';

function boss(locked: string | null, availableAt: number | null = null): DailyBoss {
  return {
    id: 'jaul',
    name: 'Jaul',
    outfitId: 444,
    outfitColors: null,
    outfitAddons: 0,
    locked,
    availableAt,
  };
}

describe('a daily boss’s state', () => {
  it('is available, locked, or on a timer until it ends', () => {
    expect(describeBossState(boss(null), 0).text).toBe('Available');
    expect(describeBossState(boss('kills'), 0).text).toBe('Locked');
    expect(describeBossState(boss('cooldown', 47_220_000), 0).text).toBe(
      'Available again in 13h07',
    );
    expect(describeBossState(boss('cooldown', 1000), 2000).text).toBe('Available');
  });
});
