import { createSessionState } from '@core/session/SessionState';
import { toInGameCharacter } from '@main/game/toInGameCharacter';
import { describe, expect, it } from 'vitest';

function playing() {
  const state = createSessionState();
  state.playerId = 2;
  state.player = { name: 'Sekional', level: 226, vocation: 'sorcerer' };

  return state;
}

describe('toInGameCharacter', () => {
  it('is nothing until the name is known', () => {
    expect(toInGameCharacter(createSessionState())).toBeNull();
  });

  it('rounds the vitals to whole percents', () => {
    const state = playing();
    state.vitals = { health: 2, maxHealth: 3, mana: 50, maxMana: 0 };

    expect(toInGameCharacter(state)).toMatchObject({ healthPercent: 67, manaPercent: 0 });
  });

  it('names the hunt from the catalog, and the city as no hunt', () => {
    const state = playing();
    state.huntNames = { 'rat-hunt': 'Rat Cellars' };
    state.scenarioId = 'rat-hunt';

    expect(toInGameCharacter(state)).toMatchObject({ huntName: 'Rat Cellars', isInCity: false });

    state.scenarioId = 'main-city';

    expect(toInGameCharacter(state)).toMatchObject({ huntName: null, isInCity: true });
  });

  it('marks the leader, and whether the player is it', () => {
    const state = playing();
    const member = { level: 1, vocation: 'knight', healthPercent: 100, manaPercent: 100 };
    state.party = {
      leaderId: 2,
      members: [
        { ...member, id: 1, name: 'Griceus' },
        { ...member, id: 2, name: 'Sekional' },
      ],
    };

    expect(toInGameCharacter(state)).toMatchObject({
      isPartyLeader: true,
      party: [
        { name: 'Griceus', isLeader: false },
        { name: 'Sekional', isLeader: true },
      ],
    });
  });
});
