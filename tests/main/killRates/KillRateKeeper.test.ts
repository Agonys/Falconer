import type { SessionState } from '@core/session/SessionState';
import { COUNT_STEP_MS, KillRateKeeper, MAX_GAP_MS } from '@main/killRates/KillRateKeeper';
import { parseKillRates } from '@main/killRates/parseKillRates';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function state(
  scenarioId: string,
  kills: Record<string, number>,
  endedAt: number | null = null,
): SessionState {
  return {
    player: { name: 'Hero' },
    scenarioId,
    huntNames: { 'rat-hunt': 'Rat Cellars', 'orc-hunt': 'Orc Camp' },
    hunt: { serverStartedAt: 1, endedAt, killsBySpecies: kills },
  } as unknown as SessionState;
}

describe('KillRateKeeper', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function hearAfter(keeper: KillRateKeeper, ms: number, heard: SessionState) {
    vi.advanceTimersByTime(ms);
    keeper.hear(heard);
  }

  it('counts the kills and time of each hunt apart, not what came before them', () => {
    const keeper = new KillRateKeeper();
    hearAfter(keeper, 0, state('rat-hunt', { rat: 3 }));
    hearAfter(keeper, COUNT_STEP_MS, state('rat-hunt', { rat: 5 }));
    // The next stop of a route: its first step only marks where it starts.
    hearAfter(keeper, COUNT_STEP_MS, state('orc-hunt', { rat: 5 }));
    hearAfter(keeper, COUNT_STEP_MS, state('orc-hunt', { rat: 5, orc: 1 }));

    expect(keeper.view('Hero')).toEqual({
      'rat-hunt': { countedMs: COUNT_STEP_MS, kills: { rat: 2 } },
      'orc-hunt': { countedMs: COUNT_STEP_MS, kills: { rat: 0, orc: 1 } },
    });
  });

  it('counts no silence, city or ended hunt', () => {
    const keeper = new KillRateKeeper();
    hearAfter(keeper, 0, state('rat-hunt', {}));
    hearAfter(keeper, MAX_GAP_MS + 1, state('rat-hunt', { rat: 9 }));
    // Each twice: a count that started on the first would grow on the second.
    hearAfter(keeper, COUNT_STEP_MS, state('main-city', { rat: 9 }));
    hearAfter(keeper, COUNT_STEP_MS, state('main-city', { rat: 12 }));
    hearAfter(keeper, COUNT_STEP_MS, state('rat-hunt', { rat: 12 }, 1));
    hearAfter(keeper, COUNT_STEP_MS, state('rat-hunt', { rat: 15 }, 1));

    expect(keeper.view('Hero')).toEqual({});
  });

  it('reads its file, leaving out what is wrong', () => {
    const rate = { countedMs: 10, kills: { rat: 1, orc: 'x' } };

    expect(parseKillRates({ Hero: { 'rat-hunt': rate, bad: { kills: {} } } })).toEqual({
      Hero: { 'rat-hunt': { countedMs: 10, kills: { rat: 1 } } },
    });
    expect(parseKillRates([])).toBeNull();
  });
});
