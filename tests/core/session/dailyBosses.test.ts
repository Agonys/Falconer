import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const NOW = 1_000_000;

const STATUS = {
  type: 'daily-boss-status',
  boosted: { bossId: 'oberon', endsInMs: 500, lootBonusPercent: 100, killBonus: 3 },
  bossPoints: 1,
  bosses: [
    { bossId: 'oberon', outfitId: 1, locked: null, availableInMs: null },
    { bossId: 'jaul', outfitId: 2, locked: 'cooldown', availableInMs: 900 },
    { bossId: 'broken', locked: null, availableInMs: null },
  ],
};

function startSession(): { session: GameSession; receive: (message: GameMessage) => void } {
  let receive: (message: GameMessage) => void = () => {};
  const session = new GameSession(
    {
      onMessage: (listener) => {
        receive = listener;

        return () => {};
      },
    },
    () => {},
  );

  return { session, receive };
}

describe('the daily bosses', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
  });

  it('keeps the bosses, their names and when their timers end', () => {
    const { session, receive } = startSession();

    receive(STATUS);

    expect(session.snapshot.dailyBosses?.boosted).toEqual({ bossId: 'oberon', endsAt: NOW + 500 });
    expect(session.snapshot.dailyBosses?.bosses).toMatchObject([
      { id: 'oberon', name: 'Grand Master Oberon', locked: null, availableAt: null },
      { id: 'jaul', name: 'Jaul', locked: 'cooldown', availableAt: NOW + 900 },
    ]);
  });

  it('keeps what a boss’s door asks and drops', () => {
    const { session, receive } = startSession();

    receive({
      type: 'daily-boss-status',
      boosted: null,
      bosses: [
        {
          bossId: 'jaul',
          outfitId: 2,
          locked: 'kills',
          minLevel: 150,
          kills: 3,
          killsRequired: 10,
          species: [{ name: 'Deepling Scout', kills: 3 }, { name: 4 }],
          key: { name: 'crystal', held: 1, access: false, trophy: 'hat' },
          bossesMissing: ['Drume', 5],
          loot: [
            { itemId: 7, name: 'coin', rarity: 'common' },
            { itemId: 8, name: 'odd', rarity: 'legendary' },
          ],
        },
      ],
    });

    expect(session.snapshot.dailyBosses?.bosses[0]).toMatchObject({
      minLevel: 150,
      isKillTotal: false,
      species: [{ name: 'Deepling Scout', kills: 3 }],
      key: { name: 'crystal', held: 1, hasAccess: false, trophy: 'hat' },
      bossesMissing: ['Drume'],
      loot: [{ itemId: 7, name: 'coin', rarity: 'common' }],
    });
  });

  it('counts no rooms before the player asked for them', () => {
    const { session, receive } = startSession();

    receive({ type: 'daily-boss-rooms', bossId: 'jaul', rooms: [{}] });

    expect(session.snapshot.dailyBossRooms).toBeNull();
  });

  it('lists a boss’s rooms, leaving out those of a chain of bosses', () => {
    const { session, receive } = startSession();
    session.snapshot.dailyBossRooms = {};

    const member = { characterId: 1, name: 'Host', level: 200, vocation: 'knight', ready: true };
    const room = { roomId: 'a', hostId: 1, members: [member] };

    receive({
      type: 'daily-boss-rooms',
      bossId: 'jaul',
      rooms: [
        room,
        { ...room, roomId: 'b', locked: true, itinerary: ['jaul'] },
        { ...room, roomId: 'c', itinerary: ['jaul', 'drume'] },
      ],
    });
    receive({ type: 'daily-boss-rooms', bossId: 'drume', rooms: 'none' });

    const listing = { hostName: 'Host', vocations: ['knight'], seats: 4 };
    expect(session.snapshot.dailyBossRooms).toEqual({
      jaul: [
        { ...listing, roomId: 'a', hasPassword: false },
        { ...listing, roomId: 'b', hasPassword: true },
      ],
    });
  });

  it('keeps the room the character is in until the game says it is in none', () => {
    const { session, receive } = startSession();
    const member = { characterId: 1, name: 'Host', level: 200, vocation: 'knight', ready: true };
    const room = { roomId: 'a', bossId: 'jaul', isPublic: true, hostId: 1, members: [member] };

    receive({ type: 'daily-boss-room', room, youId: 1, departing: false });
    receive({ type: 'daily-boss-room', room: { roomId: 5 }, youId: 1 });

    expect(session.snapshot.dailyBossRoom).toMatchObject({ roomId: 'a', youId: 1 });

    receive({ type: 'daily-boss-room', room: null, youId: 1 });
    receive({ type: 'daily-boss-refused', reason: 'kicked' });

    expect(session.snapshot.dailyBossRoom).toBeNull();
    expect(session.snapshot.dailyBossRefusal).toEqual({ reason: 'kicked', name: null });
  });

  it('keeps what the room’s screen shows of it and of its members', () => {
    const { session, receive } = startSession();
    const member = {
      characterId: 1,
      name: 'Host',
      level: 200,
      vocation: 'knight',
      ready: true,
      bossStars: { jaul: 2, drume: 3 },
    };
    const late = { ...member, characterId: 2, ready: false, lock: 'key', cursed: ['jaul'] };
    const room = {
      roomId: 'a',
      bossId: 'jaul',
      isPublic: false,
      locked: true,
      hostId: 1,
      members: [member, late],
    };

    receive({ type: 'daily-boss-room', room, youId: 2, departing: true });

    expect(session.snapshot.dailyBossRoom).toMatchObject({
      hasPassword: true,
      isDeparting: true,
      seats: 4,
      members: [
        { stars: 2, lock: null, isCursed: false },
        { stars: 2, lock: 'key', isCursed: true, isReady: false },
      ],
    });
  });

  it('keeps the room’s last 30 lines of chat, until the character is in no room', () => {
    const { session, receive } = startSession();
    for (let line = 0; line < 31; line += 1)
      receive({ type: 'daily-boss-chat', from: '', text: `${line}` });
    receive({ type: 'daily-boss-chat', from: 'Host' });

    expect(session.snapshot.dailyBossChat).toHaveLength(30);
    expect(session.snapshot.dailyBossChat[0]).toEqual({ from: '', text: '1' });

    receive({ type: 'daily-boss-room', room: null, youId: 1 });

    expect(session.snapshot.dailyBossChat).toEqual([]);
  });
});
