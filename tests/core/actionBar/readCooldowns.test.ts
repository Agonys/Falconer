import type { Cooldowns } from '@core/actionBar/ActionBar';
import { readCooldowns } from '@core/actionBar/readCooldowns';
import { describe, expect, it } from 'vitest';

const NONE: Cooldowns = { groups: {}, actions: {} };

function say(groups: Record<string, number>, spells: Record<string, number> = {}) {
  return { attack: 0, heal: 0, support: 0, item: 0, ...groups, spells };
}

describe('readCooldowns', () => {
  it('keeps what is running, by group and by action', () => {
    const read = readCooldowns(NONE, say({ attack: 2000 }, { 'test-wave': 8000, idle: 0 }), 100);

    expect(read).toEqual({
      groups: { attack: { endsAt: 2100, totalMs: 2000 } },
      actions: { 'test-wave': { endsAt: 8100, totalMs: 8000 } },
    });
  });

  it('keeps the whole length while it runs, and starts over after', () => {
    const first = readCooldowns(NONE, say({ attack: 2000 }), 0);
    const later = readCooldowns(first, say({ attack: 500 }), 1500);
    const next = readCooldowns(later, say({ attack: 1000 }), 5000);

    expect(later.groups.attack).toEqual({ endsAt: 2000, totalMs: 2000 });
    expect(next.groups.attack).toEqual({ endsAt: 6000, totalMs: 1000 });
  });

  it('drops what the message says is over, and keeps actions it does not name', () => {
    const first = readCooldowns(NONE, say({ heal: 1000 }, { 'test-wave': 8000 }), 0);
    const later = readCooldowns(first, say({ heal: 0 }), 500);

    expect(later.groups).toEqual({});
    expect(Object.keys(later.actions)).toEqual(['test-wave']);
  });

  it('gives back the same object when nothing was or is running, or nothing is said', () => {
    expect(readCooldowns(NONE, say({}), 0)).toBe(NONE);
    expect(readCooldowns(NONE, undefined, 0)).toBe(NONE);
  });
});
