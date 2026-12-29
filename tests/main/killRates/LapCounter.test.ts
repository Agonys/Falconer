import type { SessionState } from '@core/session/SessionState';
import { LapCounter } from '@main/killRates/LapCounter';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function state(lapAt: number, rats: number, isChanging = false, huntId = 'rat-hunt'): SessionState {
  return {
    scenarioId: huntId,
    bestiary: { rat: rats, orc: 7 },
    huntRouteRun: { huntIds: [huntId], current: 0, tier: 2, lapAt, lapTotal: 10, isChanging },
  } as unknown as SessionState;
}

describe('LapCounter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('says what a whole lap took and killed, once', () => {
    const counter = new LapCounter();
    expect(counter.hear('Hero', state(0, 10))).toBeNull();
    vi.advanceTimersByTime(30_000);
    expect(counter.hear('Hero', state(8, 25))).toBeNull();
    vi.advanceTimersByTime(30_000);

    expect(counter.hear('Hero', state(0, 40, true))).toEqual({
      huntId: 'rat-hunt',
      tier: 2,
      ms: 60_000,
      kills: { rat: 30 },
    });
    expect(counter.hear('Hero', state(0, 40, true))).toBeNull();
  });

  it('counts no lap it came into, nor one with a silence in it', () => {
    const counter = new LapCounter();
    counter.hear('Hero', state(80, 10));
    expect(counter.hear('Hero', state(0, 40, true))).toBeNull();

    counter.hear('Hero', state(1, 40));
    counter.hear('Hero', state(8, 60));
    vi.advanceTimersByTime(61_000);
    expect(counter.hear('Hero', state(0, 90, true))).toBeNull();
  });

  it('counts no lap left before its end', () => {
    const counter = new LapCounter();
    counter.hear('Hero', state(0, 10));
    counter.hear('Hero', state(4, 20));

    expect(counter.hear('Hero', state(0, 20, true))).toBeNull();
  });
});
