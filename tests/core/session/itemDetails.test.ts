import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { rebaseDurations } from '@core/session/rebaseDurations';
import { toCharacterSheet } from '@main/game/toCharacterSheet';
import { afterEach, describe, expect, it, vi } from 'vitest';

function startSession() {
  let send: (message: GameMessage) => void = () => undefined;
  const session = new GameSession(
    {
      onMessage: (listener) => {
        send = listener;

        return () => undefined;
      },
    },
    () => undefined,
  );

  return { session, send: (message: GameMessage) => send(message) };
}

const RING = {
  uid: 1,
  itemId: 3098,
  name: 'ring of healing',
  slot: 'ring',
  chargesTotal: 20,
  duration: { remainingMs: 60_000, totalMs: 100_000 },
};

afterEach(() => vi.useRealTimers());

describe('item details', () => {
  it('gives an item its requirements and, worn on a hunt, a running duration', () => {
    vi.useFakeTimers({ now: 1_000 });
    const { session, send } = startSession();
    send({ type: 'item-requirements', items: [{ itemId: 3098, level: 8, vocations: [] }] });
    send({ type: 'instance-enter', scenarioId: 'rats' });
    send({ type: 'player-inventory', slots: [RING], equipment: { ring: RING } });

    const inventory = toCharacterSheet(session.snapshot, null)?.inventory;
    expect(inventory?.equipment.ring).toMatchObject({
      chargesTotal: 20,
      requirement: { level: 8, vocations: [] },
      duration: { remainingMs: 60_000, totalMs: 100_000, saidAtMs: 1_000 },
      isRunningDown: true,
    });
    expect(inventory?.backpack[0]?.isRunningDown).toBeUndefined();
  });

  it('keeps what ran out on a hunt once back in the city, and nothing for time in town', () => {
    const inventory = {
      equipment: {
        ring: {
          kindId: 1,
          itemId: 1,
          count: 1,
          stats: null as never,
          duration: {
            remainingMs: 60_000,
            totalMs: 100_000,
            saidAtMs: 1_000,
          },
        },
      },
      backpack: [],
      satchel: [],
    };

    expect(rebaseDurations(inventory, true, 11_000).equipment.ring?.duration).toMatchObject({
      remainingMs: 50_000,
      saidAtMs: 11_000,
    });
    expect(rebaseDurations(inventory, false, 11_000).equipment.ring?.duration).toMatchObject({
      remainingMs: 60_000,
    });
  });
});
