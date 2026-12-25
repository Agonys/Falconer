import { createSessionState, type SessionState } from '@core/session/SessionState';
import { CharacterReporter } from '@main/game/CharacterReporter';
import { cyclopediaCatalog } from '@main/game/CyclopediaCatalog';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const NO_SHIELD = { manaShield: 0, manaShieldMax: 0, manaShieldMs: 0 };

function playing(health: number): SessionState {
  const state = createSessionState();
  state.playerId = 2;
  state.player = { name: 'Sekional', level: 226, vocation: 'sorcerer' };
  state.vitals = { ...NO_SHIELD, health, maxHealth: 100, mana: 50, maxMana: 100 };

  return state;
}

describe('CharacterReporter', () => {
  let characters: Array<InGameCharacter | null>;
  let returns: unknown[];
  let reporter: CharacterReporter;

  beforeEach(() => {
    vi.useFakeTimers();
    characters = [];
    returns = [];
    reporter = new CharacterReporter(
      'test',
      (character) => characters.push(character),
      (...line) => returns.push(line),
    );
  });

  afterEach(() => vi.useRealTimers());

  it('reports a few times a second at most, the last state winning', () => {
    const follow = reporter.followSession();
    follow(playing(90));
    follow(playing(80));
    follow(playing(70));

    expect(characters.map((character) => character?.healthPercent)).toEqual([90]);

    vi.advanceTimersByTime(250);

    expect(characters.map((character) => character?.healthPercent)).toEqual([90, 70]);
  });

  it('reports leaving at once, dropping a change still waiting', () => {
    const follow = reporter.followSession();
    follow(playing(90));
    follow(playing(80));
    reporter.leave();
    vi.advanceTimersByTime(1000);

    expect(characters.map((character) => character?.healthPercent ?? null)).toEqual([90, null]);
  });

  it('tells each hunt return once, with the hunt it came from', () => {
    const follow = reporter.followSession();
    const state = playing(90);
    state.huntNames = { 'rat-hunt': 'Rat Cellars' };
    state.scenarioId = 'rat-hunt';
    state.huntReturn = { reason: 'capacity', name: null, text: 'Out of capacity', count: 1 };
    follow(state);
    follow(state);

    expect(returns).toEqual([[state.huntReturn, 'Sekional', 'Rat Cellars']]);
  });

  it('tells of each daily reward offer once, when the character has a name', () => {
    const rewarded: string[] = [];
    const follow = new CharacterReporter(
      'test',
      () => {},
      () => {},
      undefined,
      (name) => rewarded.push(name),
    ).followSession();
    const state = playing(90);
    const offer = { choices: [], claimSentAt: null };
    state.dailyReward = offer;
    state.player = { ...state.player, name: null };
    follow(state);
    expect(rewarded).toEqual([]);

    state.player = { ...state.player, name: 'Sekional' };
    follow(state);
    follow(state);
    expect(rewarded).toEqual(['Sekional']);

    state.dailyReward = null;
    follow(state);
    state.dailyReward = offer;
    follow(state);
    expect(rewarded).toEqual(['Sekional', 'Sekional']);
  });

  it('tells your own "Leave hunt" when the countdown answers it', () => {
    reporter.followSession()(playing(90));
    reporter.askedToLeave();
    vi.advanceTimersByTime(300);
    reporter.leavePending();

    expect(returns).toEqual([
      [
        { reason: 'youLeft', name: 'Sekional', text: 'Leave hunt, asked here', count: 1 },
        'Sekional',
        null,
      ],
    ]);
  });

  it("says nothing of a countdown the player didn't ask for here", () => {
    reporter.followSession()(playing(90));
    reporter.leavePending();
    reporter.askedToLeave();
    vi.advanceTimersByTime(3001);
    reporter.leavePending();

    expect(returns).toEqual([]);
  });

  it('keeps the item requirements only when the list changes', () => {
    const keep = vi.spyOn(cyclopediaCatalog, 'keepRequirements');
    const follow = reporter.followSession();
    const state = playing(90);
    follow(state);
    follow(state);
    state.itemRequirements = {};
    follow(state);
    follow(state);

    expect(keep).toHaveBeenCalledTimes(2);
    keep.mockRestore();
  });
});
