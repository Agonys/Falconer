import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import type { HuntTally } from '@core/session/SessionState';
import { summarizeSources } from '@core/session/summarizeSources';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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

describe('hunt tally', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(100_000);
  });
  afterEach(() => vi.useRealTimers());

  it('counts experience by player and our own hits, from the hunt clock on', () => {
    const { session, send } = startSession();
    send({ type: 'welcome', playerId: 5 });
    send({ type: 'experience-gain', playerId: 5, value: 999 });
    send({ type: 'hunt-analyzer-session', startedAt: 9_000_000, durationMs: 30_000 });
    send({ type: 'experience-gain', playerId: 5, value: 100 });
    send({ type: 'experience-gain', playerId: 7, value: 40 });
    send({ type: 'experience-gain', playerId: 5, value: 20 });
    send({ type: 'creature-hit', attackerId: 5, targetId: 9, value: 300, effect: 'blood' });
    send({ type: 'creature-hit', attackerId: 7, targetId: 9, value: 50, effect: 'blood' });

    expect(session.snapshot.hunt).toMatchObject({
      serverStartedAt: 9_000_000,
      startedAt: 70_000,
      countingSince: 100_000,
      endedAt: null,
      experienceByPlayer: { 5: 120, 7: 40 },
      damage: 300,
    });
  });

  it('follows a premium account by its analyzer updates, as by the session', () => {
    const { session, send } = startSession();
    const update = (startedAt: number, durationMs: number) =>
      send({ type: 'hunt-analyzer-update', startedAt, durationMs, kills: 9, experience: 999 });
    send({ type: 'welcome', playerId: 5 });
    send({ type: 'instance-enter', scenarioId: 'rat-hunt' });
    update(1, 30_000);
    send({ type: 'experience-gain', playerId: 5, value: 10 });
    vi.setSystemTime(101_000);
    update(1, 31_000);

    expect(session.snapshot.hunt).toMatchObject({
      serverStartedAt: 1,
      startedAt: 70_000,
      countingSince: 100_000,
      experienceByPlayer: { 5: 10 },
    });

    update(2, 0);
    expect(session.snapshot.hunt).toMatchObject({ startedAt: 101_000, experienceByPlayer: {} });
  });

  it('does not bring a hunt back from an update that comes in the city', () => {
    const { session, send } = startSession();
    const update = () => send({ type: 'hunt-analyzer-update', startedAt: 1, durationMs: 0 });
    send({ type: 'welcome', playerId: 5 });
    send({ type: 'instance-enter', scenarioId: 'main-city' });
    update();
    expect(session.snapshot.hunt).toBeNull();

    send({ type: 'instance-enter', scenarioId: 'rat-hunt' });
    update();
    vi.setSystemTime(160_000);
    send({ type: 'instance-enter', scenarioId: 'main-city' });
    update();
    expect(session.snapshot.hunt).toMatchObject({ endedAt: 160_000 });

    send({ type: 'instance-enter', scenarioId: 'rat-hunt' });
    update();
    expect(session.snapshot.hunt).toMatchObject({ endedAt: null });
  });

  it('stops in the city, goes on in the same hunt, and starts over in a new one', () => {
    const { session, send } = startSession();
    send({ type: 'welcome', playerId: 5 });
    send({ type: 'hunt-analyzer-session', startedAt: 1, durationMs: 0 });
    send({ type: 'experience-gain', playerId: 5, value: 10 });
    vi.setSystemTime(160_000);
    send({ type: 'instance-enter', scenarioId: 'main-city' });
    send({ type: 'experience-gain', playerId: 5, value: 99 });

    expect(session.snapshot.hunt).toMatchObject({
      endedAt: 160_000,
      experienceByPlayer: { 5: 10 },
    });

    send({ type: 'hunt-analyzer-session', startedAt: 1, durationMs: 60_000 });
    expect(session.snapshot.hunt).toMatchObject({ endedAt: null, experienceByPlayer: { 5: 10 } });

    send({ type: 'hunt-analyzer-session', startedAt: 2, durationMs: 0 });
    expect(session.snapshot.hunt).toMatchObject({ startedAt: 160_000, experienceByPlayer: {} });
  });
});

describe('damage and healing by source', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  /** Each inner list is one server batch, 100 ms after the one before. */
  function hunt(batches: GameMessage[][]): HuntTally {
    vi.setSystemTime(0);
    const { session, send } = startSession();
    send({ type: 'welcome', playerId: 5 });
    send({ type: 'hunt-analyzer-session', startedAt: 1, durationMs: 0 });
    batches.forEach((batch, index) => {
      vi.setSystemTime((index + 1) * 100);
      for (const message of batch) send(message);
    });
    vi.setSystemTime(100_000);
    send({ type: 'instance-enter', scenarioId: 'main-city' });

    return session.snapshot.hunt as HuntTally;
  }

  const hit = (value: number, attackerId = 5): GameMessage => ({
    type: 'creature-hit',
    attackerId,
    targetId: 9,
    value,
    effect: 'blood',
  });
  const cast = (spellId: string, id = 5): GameMessage => ({
    type: 'creature-say',
    id,
    kind: 'spell',
    text: 'words',
    spellId,
  });
  const heal = (id: number, value: number): GameMessage => ({
    type: 'creature-restore',
    id,
    vital: 'health',
    value,
  });
  const arrow: GameMessage = { type: 'projectile-move', attackerId: 5, kind: 'diamondarrow' };

  it('gives hits to the cast in their batch, else to the arrow or melee', () => {
    const tally = hunt([
      [hit(300), hit(200), cast('front-sweep')],
      [arrow, hit(90)],
      [hit(40)],
      [hit(7, 6), cast('front-sweep', 6)],
      [{ type: 'creature-say', id: 5, kind: 'spell', text: 'Avalanche', itemId: 3161 }, hit(60)],
    ]);

    expect(summarizeSources(tally).damage).toEqual({
      'spell:front-sweep': 500,
      'attack:diamondarrow': 90,
      melee: 40,
      'rune:3161': 60,
    });
  });

  it("gives a heal's health to it, a potion's to the potion, the rest to regeneration", () => {
    const tally = hunt([
      [heal(5, 150), cast('wound-cleansing')],
      [heal(5, 140), cast('wound-cleansing')],
      [
        heal(5, 900),
        { type: 'creature-say', id: 5, kind: 'spell', text: 'Aaaah...', itemId: 23375 },
      ],
      [heal(5, 12)],
      [heal(7, 400), cast('heal-friend')],
      [heal(8, 50), cast('light-healing', 8), heal(5, 1)],
    ]);

    expect(summarizeSources(tally).healing).toEqual({
      'spell:wound-cleansing': 290,
      'spell:heal-friend': 400,
      'potion:23375': 900,
      other: 13,
    });
  });

  it("gives what came with a spell that mostly doesn't hit to the auto-attack, and leech to regeneration", () => {
    const tally = hunt([
      [cast('haste')],
      [cast('haste')],
      [arrow, hit(80), cast('haste')],
      [hit(500), heal(5, 20), cast('energy-wave')],
      [hit(450), heal(5, 15), cast('energy-wave')],
    ]);

    expect(summarizeSources(tally)).toEqual({
      damage: { 'attack:diamondarrow': 80, 'spell:energy-wave': 950 },
      healing: { other: 35 },
    });
  });
});

describe('damage by weapon', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('keeps each hit under the weapon held then, through a swap and a swap back', () => {
    vi.setSystemTime(0);
    const { session, send } = startSession();
    const rod = { itemId: 16118, name: 'glacial rod' };
    const wand = { itemId: 8092, name: 'wand of starstorm' };
    const bow = { itemId: 27455, name: 'bow of destruction', ammoType: 'arrow' };
    const hold = (item: object): GameMessage => ({
      type: 'inventory-delta',
      changes: [{ container: 'equipment', slot: 'weapon', item }],
    });
    const shot = (kind: string, value: number): GameMessage[] => [
      { type: 'projectile-move', attackerId: 5, kind },
      { type: 'creature-hit', attackerId: 5, targetId: 9, value, effect: 'blood' },
    ];
    const batches = [
      [hold(rod), ...shot('smallice', 100)],
      [hold(wand), ...shot('energy', 30)],
      [{ type: 'creature-hit', attackerId: 5, targetId: 9, value: 4, effect: 'blood' }],
      [hold(rod), ...shot('smallice', 50)],
      [hold(bow), ...shot('diamondarrow', 7)],
    ];
    send({ type: 'welcome', playerId: 5 });
    send({ type: 'hunt-analyzer-session', startedAt: 1, durationMs: 0 });
    batches.forEach((batch, index) => {
      vi.setSystemTime((index + 1) * 100);
      for (const message of batch) send(message);
    });
    send({ type: 'instance-enter', scenarioId: 'main-city' });
    const tally = session.snapshot.hunt as HuntTally;

    expect(summarizeSources(tally).damage).toEqual({
      'attack:smallice@16118': 150,
      'attack:energy@8092': 30,
      'melee@8092': 4,
      'attack:diamondarrow': 7,
    });
    expect(tally.weaponNames).toEqual({
      16118: 'glacial rod',
      8092: 'wand of starstorm',
      27455: 'bow of destruction',
    });
  });
});

describe('party counters', () => {
  it("reads each member's damage, healing and, while costs are shared, gold spent", () => {
    const { session, send } = startSession();
    const member = { level: 259, vocation: 'knight', healthPercent: 100, manaPercent: 70 };
    send({
      type: 'party-update',
      leaderId: 1,
      members: [
        {
          ...member,
          id: 1,
          name: 'Griceus',
          dps: 335,
          damageTotal: 2_817_002,
          hps: 30,
          healTotal: 9,
        },
        { ...member, id: 2, name: 'Sekional', staminaMinutes: 427 },
      ],
      sharedCosts: { active: true, spent: [{ id: 1, gold: 1_589_246 }] },
    });

    expect(session.snapshot.party?.members).toMatchObject([
      {
        damage: 2_817_002,
        healing: 9,
        damagePerSecond: 335,
        healingPerSecond: 30,
        staminaMinutes: null,
        spentGold: 1_589_246,
      },
      { damage: 0, staminaMinutes: 427, spentGold: null },
    ]);
  });
});
