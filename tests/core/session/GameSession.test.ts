import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { describe, expect, it } from 'vitest';

function play(messages: GameMessage[]) {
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
  for (const message of messages) send(message);

  return session.snapshot;
}

const self = { id: 5, kind: 'player', name: 'Agonys', level: 223, vocation: 'paladin' };

describe('GameSession', () => {
  it("reads the player from its own creature, not others'", () => {
    const state = play([
      { type: 'welcome', playerId: 5 },
      { type: 'creature-appear', creature: { ...self, id: 6, name: 'King Skurcerer' } },
      { type: 'creature-appear', creature: self },
    ]);

    expect(state.player).toEqual({ name: 'Agonys', level: 223, vocation: 'paladin' });
  });

  it('follows the level from player-stats', () => {
    const state = play([
      { type: 'welcome', playerId: 5 },
      { type: 'creature-appear', creature: self },
      { type: 'player-stats', level: 224, vocation: 'paladin' },
    ]);

    expect(state.player.level).toBe(224);
  });

  it('forgets the previous character on a new welcome', () => {
    const state = play([
      { type: 'welcome', playerId: 5 },
      { type: 'creature-appear', creature: self },
      { type: 'welcome', playerId: 9 },
    ]);

    expect(state.player.name).toBeNull();
  });

  it('ignores a creature before welcome says who the player is', () => {
    const state = play([{ type: 'creature-appear', creature: self }]);

    expect(state.player.name).toBeNull();
  });

  it('counts types no handler reads', () => {
    const state = play([{ type: 'world-effect' }, { type: 'world-effect' }]);

    expect(state.unhandledCounts).toEqual({ 'world-effect': 2 });
  });
});
