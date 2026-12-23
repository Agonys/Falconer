import { createSessionState } from '@core/session/SessionState';
import { toInGameCharacter } from '@main/game/toInGameCharacter';
import { describe, expect, it } from 'vitest';

const NO_SHIELD = { manaShield: 0, manaShieldMax: 0, manaShieldMs: 0 };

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
    state.vitals = { ...NO_SHIELD, health: 2, maxHealth: 3, mana: 50, maxMana: 0 };

    expect(toInGameCharacter(state)).toMatchObject({ healthPercent: 67, manaPercent: 0 });
  });

  it('gives when the hunt session ends, to the minute', () => {
    const state = playing();
    state.huntSessionEndsAt = 3 * 60_000 + 20_000;

    expect(toInGameCharacter(state)?.huntSessionEndsAt).toBe(3 * 60_000);
  });

  it('gives whether the account is premium', () => {
    const state = playing();
    state.isPremium = true;

    expect(toInGameCharacter(state)?.isPremium).toBe(true);
  });

  it('gives the numbers behind the bars, stamina in whole minutes', () => {
    const state = playing();
    state.vitals = { ...NO_SHIELD, health: 2985, maxHealth: 3000, mana: 10, maxMana: 4557 };
    state.progress = {
      experience: 3_764_992,
      experienceNeeded: 4_104_200,
      staminaMs: 8_830_222,
      isStaminaDraining: true,
    };
    state.statusIds = ['haste', 'twitch-stamina'];
    state.capacity = 529_561;
    state.carried = { backpack: { 0: 2000, 3: 61 }, equipment: { armor: 12_000 } };

    expect(toInGameCharacter(state)?.stats).toEqual({
      health: 2985,
      maxHealth: 3000,
      mana: 10,
      maxMana: 4557,
      experience: 3_764_992,
      experienceNeeded: 4_104_200,
      staminaMinutes: 147,
      isStaminaDraining: true,
      hasTwitchStamina: true,
      capacity: 529_561,
      freeCapacity: 515_500,
    });
  });

  it('names each species killed in the hunt and gives the look the game showed', () => {
    const state = playing();
    state.hunt = {
      serverStartedAt: 1,
      startedAt: 0,
      countingSince: 0,
      endedAt: null,
      experienceByPlayer: {},
      damage: 0,
      damageBySource: {},
      healingBySource: {},
      weaponNames: {},
      casts: {},
      lootByItem: {},
      suppliesByItem: {},
      killsBySpecies: { cobraScout: 4, sonOfVerminor: 1 },
      batch: null,
    };
    state.monsterLooks = {
      cobraScout: { name: 'Cobra Scout', outfitId: 1217, outfitColors: null },
    };

    expect(toInGameCharacter(state)?.hunt?.kills).toEqual({
      cobraScout: {
        name: 'Cobra Scout',
        count: 4,
        look: { outfitId: 1217, outfitColors: null },
      },
      sonOfVerminor: { name: 'Son of Verminor', count: 1, look: null },
    });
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
    const member = {
      level: 1,
      vocation: 'knight',
      healthPercent: 100,
      manaPercent: 100,
      damage: 0,
      healing: 0,
      damagePerSecond: 0,
      healingPerSecond: 0,
      staminaMinutes: null,
      followsLeader: false,
      spentGold: null,
    };
    state.party = {
      sharedCosts: null,
      kickVote: null,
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

  it('has a magic shield as the game draws it, at most as wide as the mana left', () => {
    const state = playing();
    const vitals = { health: 1, maxHealth: 1, maxMana: 1000, manaShieldMax: 400 };
    state.vitals = { ...vitals, mana: 800, manaShield: 300, manaShieldMs: 9_600 };

    expect(toInGameCharacter(state, 1_000)).toMatchObject({
      manaShield: { percent: 30, endsAt: 11_000 },
    });

    state.vitals = { ...vitals, mana: 100, manaShield: 300, manaShieldMs: 9_600 };
    expect(toInGameCharacter(state, 1_000)?.manaShield?.percent).toBe(10);
  });

  it('has no magic shield once its time is up or without one', () => {
    const state = playing();
    state.vitals = { health: 1, maxHealth: 1, mana: 1, maxMana: 1, ...NO_SHIELD };
    expect(toInGameCharacter(state)?.manaShield).toBeNull();

    state.vitals = { ...state.vitals, manaShield: 5, manaShieldMax: 10, manaShieldMs: 0 };
    expect(toInGameCharacter(state)?.manaShield).toBeNull();
  });
});
