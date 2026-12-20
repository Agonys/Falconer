import { MESSAGE_HANDLERS } from '@core/messages/handlers';
import { MessageRouter } from '@core/messages/MessageRouter';
import type { GameMessage } from '@core/protocol/messageTypes';
import { createSessionState } from '@core/session/SessionState';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const router = new MessageRouter(MESSAGE_HANDLERS);
const rat = { name: 'Rat', outfitId: 21 };
const preyMessage: GameMessage = {
  type: 'prey-state',
  slots: [
    {
      state: 'active',
      candidates: [],
      monster: rat,
      bonus: { type: 'damage', stars: 4, percent: 13 },
      remainingMs: 100_000,
      totalMs: 7_200_000,
      option: 'none',
      freeRerollAt: 5,
    },
    { state: 'selection', candidates: [rat], option: 'none' },
    { state: 'locked', unlock: 'store', candidates: [], option: 'none' },
  ],
  wildcards: 1,
  wildcardMax: 1000,
  rerollPrice: 50600,
  bonusRerollCost: 1,
  selectCost: 5,
  premium: false,
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000);
});
afterEach(() => vi.useRealTimers());

function play(...messages: GameMessage[]) {
  const state = createSessionState();
  for (const message of messages) router.dispatch(message, state);

  return state;
}

describe('prey messages', () => {
  it('reads the slots', () => {
    const state = play(preyMessage);

    expect(state.isPremium).toBe(false);
    expect(state.prey).toMatchObject({ wildcards: 1, countingSince: null, revision: 1 });
    expect(state.prey?.slots[0].monster).toEqual({ ...rat, outfitColors: null });
    expect(state.prey?.slots[2]).toMatchObject({ state: 'locked', unlock: 'store' });
  });

  it('ignores a message with a wrong slot, keeping premium', () => {
    const state = play({ ...preyMessage, slots: [{ state: 'other', candidates: [] }] });

    expect(state.prey).toBeNull();
    expect(state.isPremium).toBe(false);
  });

  it('ignores a list with a wrong monster: picks count by index', () => {
    const slots = [{ state: 'selection', candidates: [rat, { name: 'x' }] }];

    expect(play({ ...preyMessage, slots }).prey).toBeNull();
  });

  it('uses up time only on a hunt', () => {
    const state = play({ type: 'instance-enter', scenarioId: 'main-city' }, preyMessage);
    vi.setSystemTime(61_000);
    router.dispatch({ type: 'instance-enter', scenarioId: 'rat-hunt' }, state);
    expect(state.prey?.slots[0].remainingMs).toBe(100_000);
    expect(state.prey?.countingSince).toBe(61_000);

    vi.setSystemTime(91_000);
    router.dispatch({ type: 'instance-enter', scenarioId: 'main-city' }, state);
    expect(state.prey?.slots[0].remainingMs).toBe(70_000);
    expect(state.prey?.countingSince).toBeNull();
  });

  it('keeps the gold and the answer to an action', () => {
    const state = play(
      { type: 'player-inventory', slots: [], equipment: {}, gold: 500 },
      { type: 'inventory-delta', changes: [], gold: 200 },
      { type: 'prey-result', slot: 0, ok: false },
    );

    expect(state.gold).toBe(200);
    expect(state.preyResult).toEqual({ slot: 0, ok: false, count: 1 });
  });
});
