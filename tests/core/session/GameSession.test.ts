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

  it('reads the party, dropping members with broken fields, and no members as no party', () => {
    const member = { level: 178, vocation: 'knight', healthPercent: 100, manaPercent: 76 };
    const state = play([
      { type: 'welcome', playerId: 5 },
      {
        type: 'party-update',
        leaderId: 1,
        members: [
          { ...member, id: 1, name: 'Griceus' },
          { ...member, id: 'x', name: 'Broken' },
        ],
      },
    ]);

    expect(state.party?.members.map(({ name }) => name)).toEqual(['Griceus']);
    expect(play([{ type: 'party-update', leaderId: null, members: [] }]).party).toBeNull();
  });

  it('takes the vitals from both player-stats and player-vitals, magic shield included', () => {
    const vitals = {
      health: 10,
      maxHealth: 20,
      mana: 5,
      maxMana: 40,
      manaShield: 3,
      manaShieldMax: 8,
      manaShieldMs: 1_200,
    };
    const state = play([
      { type: 'player-stats', level: 3, ...vitals },
      { type: 'player-vitals', ...vitals, health: 15 },
    ]);

    expect(state.vitals).toEqual({ ...vitals, health: 15 });
  });

  it("keeps the hunt catalog across a new welcome, but not the last entry's place", () => {
    const state = play([
      { type: 'hunt-catalog', hunts: [{ id: 'rat-hunt', name: 'Rat Cellars' }] },
      { type: 'instance-enter', scenarioId: 'rat-hunt' },
      { type: 'welcome', playerId: 9 },
    ]);

    expect(state.huntNames).toEqual({ 'rat-hunt': 'Rat Cellars' });
    expect(state.scenarioId).toBeNull();
  });

  it('counts types no handler reads', () => {
    const state = play([{ type: 'world-effect' }, { type: 'world-effect' }]);

    expect(state.unhandledCounts).toEqual({ 'world-effect': 2 });
  });
});
