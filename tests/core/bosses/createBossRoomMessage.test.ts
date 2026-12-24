import { type BossRoomAction, createBossRoomMessage } from '@core/bosses/createBossRoomMessage';
import type { DailyBossRoom, DailyBossRoomMember } from '@core/bosses/DailyBossRoom';
import { describe, expect, it } from 'vitest';

function createMember(characterId: number, isReady: boolean): DailyBossRoomMember {
  return {
    characterId,
    name: `Player ${characterId}`,
    level: 200,
    vocation: 'knight',
    isReady,
    stars: 0,
    lock: null,
    isCursed: false,
  };
}

function createRoom(changes: Partial<DailyBossRoom> = {}): DailyBossRoom {
  return {
    roomId: 'a',
    bossId: 'jaul',
    isPublic: true,
    hasPassword: false,
    isDeparting: false,
    seats: 4,
    hostId: 1,
    youId: 1,
    members: [createMember(1, true), createMember(2, true)],
    ...changes,
  };
}

const HOST_ONLY: BossRoomAction[] = [
  { type: 'privacy', isPublic: false },
  { type: 'invite', name: 'Friend' },
  { type: 'start' },
  { type: 'kick', characterId: 1 },
];

describe('createBossRoomMessage', () => {
  it('sends the host’s clicks as the game does', () => {
    const room = createRoom();

    expect(createBossRoomMessage(room, 0, { type: 'privacy', isPublic: false })).toEqual({
      type: 'daily-boss-privacy',
      isPublic: false,
    });
    expect(
      createBossRoomMessage(room, 0, { type: 'privacy', isPublic: false, password: ' ' }),
    ).toEqual({ type: 'daily-boss-privacy', isPublic: false, password: '' });
    expect(createBossRoomMessage(room, 0, { type: 'invite', name: ' Friend ' })).toEqual({
      type: 'daily-boss-invite',
      name: 'Friend',
    });
    expect(createBossRoomMessage(room, 0, { type: 'kick', characterId: 2 })).toEqual({
      type: 'daily-boss-kick',
      characterId: 2,
    });
    expect(createBossRoomMessage(room, 0, { type: 'start' })).toEqual({ type: 'daily-boss-start' });
  });

  it('keeps the host’s clicks from a member', () => {
    const room = createRoom({ youId: 2 });

    for (const action of HOST_ONLY) expect(createBossRoomMessage(room, 0, action)).toBeNull();
  });

  it('readies a member, not the host', () => {
    const ready: BossRoomAction = { type: 'ready', isReady: true };

    expect(createBossRoomMessage(createRoom({ youId: 2 }), 0, ready)).toEqual({
      type: 'daily-boss-ready',
      ready: true,
    });
    expect(createBossRoomMessage(createRoom(), 0, ready)).toBeNull();
  });

  it('starts only with everyone ready, and removes no one but another member', () => {
    const waiting = createRoom({ members: [createMember(1, true), createMember(2, false)] });

    expect(createBossRoomMessage(waiting, 0, { type: 'start' })).toBeNull();
    expect(createBossRoomMessage(waiting, 0, { type: 'kick', characterId: 1 })).toBeNull();
    expect(createBossRoomMessage(waiting, 0, { type: 'kick', characterId: 3 })).toBeNull();
  });

  it('lights only unlocked stars', () => {
    const room = createRoom();

    expect(createBossRoomMessage(room, 1, { type: 'stars', stars: 1 })).toEqual({
      type: 'daily-boss-stars',
      stars: 1,
    });
    expect(createBossRoomMessage(room, 1, { type: 'stars', stars: 2 })).toBeNull();
    expect(createBossRoomMessage(room, null, { type: 'stars', stars: 0 })).toBeNull();
  });

  it('only chats once the room is leaving, and sends nothing without a room', () => {
    const room = createRoom({ isDeparting: true });
    const say: BossRoomAction = { type: 'say', text: ' hi ' };

    expect(createBossRoomMessage(room, 0, say)).toEqual({ type: 'daily-boss-say', text: 'hi' });
    expect(createBossRoomMessage(room, 0, { type: 'start' })).toBeNull();
    expect(createBossRoomMessage(null, 0, say)).toBeNull();
  });
});
