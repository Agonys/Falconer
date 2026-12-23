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

  it('reads the progress from player-stats', () => {
    const progress = { experience: 5, experienceNeeded: 10, staminaMs: 60_000 };
    const state = play([{ type: 'player-stats', ...progress, staminaDraining: true }]);

    expect(state.progress).toEqual({ ...progress, isStaminaDraining: true });
  });

  it('turns huntSessionRemainingMs into when the session ends, null when the game says null', () => {
    const before = Date.now();
    const state = play([{ type: 'player-stats', huntSessionRemainingMs: 3_600_000 }]);

    expect(state.huntSessionEndsAt).toBeGreaterThanOrEqual(before + 3_600_000);
    expect(
      play([{ type: 'player-stats', huntSessionRemainingMs: '3600000' }]).huntSessionEndsAt,
    ).toBeNull();
    expect(
      play([{ type: 'player-stats', huntSessionRemainingMs: null }]).huntSessionEndsAt,
    ).toBeNull();
  });

  it('reads whether the account is premium from prey-state, ignoring a wrong field', () => {
    expect(play([{ type: 'prey-state', premium: true }]).isPremium).toBe(true);
    expect(play([{ type: 'prey-state', premium: false }]).isPremium).toBe(false);
    expect(play([{ type: 'prey-state', premium: 'yes' }]).isPremium).toBeNull();
  });

  it('keeps the effects on the player from both vitals messages, until one lists them again', () => {
    const vitals = { health: 1, maxHealth: 1, mana: 1, maxMana: 1 };
    const twitch = { id: 'twitch-stamina', remainingMs: 139_690 };

    expect(
      play([{ type: 'player-stats', ...vitals, statuses: [twitch, { remainingMs: 1 }] }]).statusIds,
    ).toEqual(['twitch-stamina']);
    expect(
      play([
        { type: 'player-vitals', ...vitals, statuses: [twitch] },
        { type: 'player-vitals', ...vitals },
      ]).statusIds,
    ).toEqual(['twitch-stamina']);
    expect(
      play([
        { type: 'player-vitals', ...vitals, statuses: [twitch] },
        { type: 'player-vitals', ...vitals, statuses: [] },
      ]).statusIds,
    ).toEqual([]);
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

  it('keeps each hunt with its monsters, leaving out what is wrong', () => {
    const colors = { head: 1, body: 2, legs: 3, feet: 4 };
    const state = play([
      {
        type: 'hunt-catalog',
        hunts: [
          {
            id: 'rat-hunt',
            name: 'Rat Cellars',
            bests: {
              solo: { experiencePerHour: 18000, balancePerHour: -11500 },
              party: { experiencePerHour: 'much' },
            },
            description: 'Damp cellars.',
            loot: [{ itemId: 'no id' }, { itemId: 3607, name: 'cheese', rarity: 'common' }],
            tiers: [
              {
                name: 'Bold',
                monsterCount: 5,
                monsterIndexes: [0, 1, 2],
                loot: [{ index: 0 }, { index: 1, rarity: 'rare' }],
              },
            ],
            monsters: [
              { name: 'No look either' },
              { name: 'Rat', outfitId: 21, bestiaryId: 'rat', elements: { ice: -10 } },
              { name: 'Cave Rat', outfitId: 56, outfitColors: colors },
              { name: 'No look' },
            ],
          },
          { name: 'No id' },
        ],
      },
    ]);

    expect(state.hunts).toEqual([
      {
        id: 'rat-hunt',
        name: 'Rat Cellars',
        description: 'Damp cellars.',
        monsters: [
          {
            name: 'Rat',
            outfitId: 21,
            outfitColors: null,
            bestiaryId: 'rat',
            elements: { ice: -10 },
          },
          {
            name: 'Cave Rat',
            outfitId: 56,
            outfitColors: colors,
            bestiaryId: null,
            elements: {},
          },
        ],
        loot: [{ itemId: 3607, name: 'cheese', rarity: 'common' }],
        tiers: [
          {
            name: 'Bold',
            monsterCount: 5,
            index: 0,
            monsterIndexes: [0, 1],
            loot: [{ itemId: 3607, name: 'cheese', rarity: 'rare' }],
          },
        ],
        portraitIndex: 0,
        bests: { solo: { experiencePerHour: 18000, balancePerHour: -11500 }, party: null },
      },
    ]);
  });

  it("keeps the Cyclopedia's monster statistics, leaving out what is wrong", () => {
    const rat = {
      name: 'Rat',
      outfitId: 21,
      outfitColors: null,
      maxHealth: 20,
      experience: 5,
      speed: 134,
      attack: { min: 0, max: 8, intervalMs: 2000 },
      elements: { fire: -10, holy: 20 },
      bestiaryClass: 'Mammal',
      killsRequired: 250,
    };
    const state = play([
      {
        type: 'cyclopedia-catalog',
        items: [{ itemId: 3031, name: 'gold coin', weight: 10 }, { name: 'no id' }],
        monsters: [
          { id: 'rat', ...rat, loot: [{ itemId: 3031, rarity: 'common', max: 4 }, {}] },
          { id: 'broken', maxHealth: 'lots' },
        ],
      },
    ]);

    expect(state.cyclopedia?.monsters).toEqual({
      rat: { ...rat, drops: [{ itemId: 3031, rarity: 'common', max: 4 }] },
    });
    expect(state.cyclopedia?.items[3031]).toMatchObject({ name: 'gold coin', weight: 10 });
    expect(Object.keys(state.cyclopedia?.items ?? {})).toEqual(['3031']);
  });

  it('counts types no handler reads', () => {
    const state = play([{ type: 'world-effect' }, { type: 'world-effect' }]);

    expect(state.unhandledCounts).toEqual({ 'world-effect': 2 });
  });

  it('reads who heads back to the city and why from the server line', () => {
    const state = play([
      {
        type: 'system-message',
        text: 'Agonys died — heading back to the city.',
        template: '{name} died — heading back to the city.',
        params: { name: 'Agonys' },
      },
    ]);

    expect(state.huntReturn).toEqual({
      reason: 'died',
      name: 'Agonys',
      text: 'Agonys died — heading back to the city.',
      count: 1,
    });
  });

  it('reads a line without a template by its text, counts it twice, and ignores others', () => {
    const line = {
      type: 'system-message',
      text: 'Out of capacity — heading back to the city.',
    };
    const state = play([line, { type: 'system-message', text: 'You see a rat.' }, line]);

    expect(state.huntReturn).toEqual({ reason: 'capacity', name: null, text: line.text, count: 2 });
  });
});
