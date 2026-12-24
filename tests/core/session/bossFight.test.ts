import { MESSAGE_HANDLERS } from '@core/messages/handlers';
import type { GameMessage } from '@core/protocol/messageTypes';
import { createSessionState } from '@core/session/SessionState';
import { describe, expect, it } from 'vitest';

function apply(...messages: GameMessage[]) {
  const state = createSessionState();
  for (const message of messages) {
    for (const handler of MESSAGE_HANDLERS) {
      if (handler.type === message.type) handler.handle(message, state);
    }
  }

  return state.boss;
}

const enter = { type: 'instance-enter', scenarioId: 'boss-facelessBane' };
const fight = {
  type: 'daily-boss-fight',
  fight: { creatureId: 7, name: 'Faceless Bane', healthPercent: 100, remainingMs: 1_800_000 },
};
const health = { type: 'creature-health', id: 7, healthPercent: 40 };

describe('boss fight', () => {
  it('names the room before the fight', () => {
    expect(apply(enter)).toMatchObject({ name: 'Faceless Bane', healthPercent: null });
  });

  it('follows the health of the boss alone', () => {
    const other = { ...health, id: 8, healthPercent: 5 };

    expect(apply(enter, fight, health, other)).toMatchObject({ healthPercent: 40 });
  });

  it('keeps the victory when the fight ends', () => {
    const victory = { type: 'daily-boss-victory', bossName: 'Faceless Bane' };
    const over = { type: 'daily-boss-fight', fight: null };

    expect(apply(enter, fight, victory, over)).toMatchObject({ isDefeated: true });
    expect(apply(enter, fight, over)).toMatchObject({ healthPercent: null, isDefeated: false });
  });

  it('finds the boss of a fight joined late by its name, once it has lost health', () => {
    const appear = (id: number, name: string, healthPercent: number) => ({
      type: 'creature-appear',
      creature: { id, kind: 'monster', name, healthPercent },
    });
    const add = appear(8, 'Burster Spectre', 50);

    expect(apply(enter, add, appear(7, 'Faceless Bane', 72))).toMatchObject({
      creatureId: 7,
      healthPercent: 72,
      endsAt: null,
    });
    expect(apply(enter, appear(7, 'Faceless Bane', 100))).toMatchObject({ healthPercent: null });
    expect(apply(enter, appear(7, 'Faceless Bane', 100), health)).toMatchObject({
      healthPercent: 40,
    });
  });

  it('keeps the fight it was told over a creature of the same name', () => {
    const twin = {
      type: 'creature-appear',
      creature: { id: 8, kind: 'monster', name: 'Faceless Bane', healthPercent: 5 },
    };

    expect(apply(enter, fight, twin)).toMatchObject({ creatureId: 7, healthPercent: 100 });
  });

  it('is gone in the city', () => {
    expect(apply(enter, fight, { type: 'instance-enter', scenarioId: 'main-city' })).toBeNull();
  });
});
