import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { itemValue, valueOfItems } from '@core/session/itemValue';
import { createSessionState } from '@core/session/SessionState';
import { describe, expect, it } from 'vitest';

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

const drop = (itemId: number, count: number): GameMessage => ({
  type: 'loot-drop',
  item: { uid: itemId * 10 + count, itemId, count, name: 'item' },
});

describe('loot and supplies', () => {
  it('counts loot and the potions and runes used, during a hunt only', () => {
    const { session, send } = startSession();
    send({ type: 'welcome', playerId: 5 });
    send(drop(3033, 1));
    send({ type: 'hunt-analyzer-session', startedAt: 1, durationMs: 0 });
    send(drop(3031, 90));
    send(drop(3031, 6));
    send(drop(3033, 1));
    send({ type: 'creature-say', id: 5, kind: 'spell', text: 'Aaaah...', itemId: 238 });
    send({ type: 'creature-say', id: 5, kind: 'spell', text: 'avalanche rune', itemId: 3161 });
    send({ type: 'creature-say', id: 7, kind: 'spell', text: 'Aaaah...', itemId: 238 });
    send({ type: 'creature-say', id: 5, kind: 'spell', text: 'exori', spellId: 'berserk' });
    send({ type: 'instance-enter', scenarioId: 'main-city' });
    send(drop(3033, 1));

    expect(session.snapshot.hunt).toMatchObject({
      lootByItem: { 3031: 96, 3033: 1 },
      suppliesByItem: { 238: 1, 3161: 1 },
    });
  });

  it('prices at the NPC price unless the player chose otherwise', () => {
    const { session, send } = startSession();
    send({
      type: 'item-values',
      npc: [
        [3033, 200],
        [238, 47],
      ],
      auction: [
        [3033, 179],
        [9, 5],
      ],
    });
    send({
      type: 'analyzer-values',
      entries: [
        { itemId: 3033, mode: 'auction' },
        { itemId: 238, mode: 'custom', value: 60 },
        { itemId: 4, mode: 'bogus' },
      ],
    });
    const state = session.snapshot;

    expect(itemValue(3033, state)).toBe(179);
    expect(itemValue(238, state)).toBe(60);
    // The market's price alone isn't used.
    expect(itemValue(9, state)).toBe(0);
    expect(itemValue(3031, state)).toBe(1);
    expect(state.analyzerValues[4]).toBeUndefined();
  });

  it('falls back to the NPC price when the market has none', () => {
    const state = createSessionState();
    state.itemValues.npc = { 3035: 100 };
    state.analyzerValues = { 3035: { mode: 'auction', value: null } };

    expect(valueOfItems({ 3035: 3, 3031: 50 }, state)).toBe(350);
  });
});
