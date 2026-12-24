import { answerBossNotice } from '@core/bosses/answerBossNotice';
import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const NOW = 1_000_000;
const HOST_ID = 1;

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

/** A room of Jaul's hosted by Ana, one member per flag; `true`: ready. */
function room(ready: boolean[], extra: Record<string, unknown> = {}): GameMessage {
  const members = ready.map((isReady, index) => ({
    characterId: index + 1,
    name: ['Ana', 'Bo', 'Cy', 'Di'][index],
    level: 100,
    vocation: 'knight',
    ready: isReady,
  }));

  return {
    type: 'daily-boss-room',
    youId: HOST_ID,
    room: { roomId: 'jaul-1', bossId: 'jaul', hostId: HOST_ID, members, itinerary: ['jaul'] },
    ...extra,
  };
}

const INVITE = {
  type: 'daily-boss-invited',
  roomId: 'jaul-1',
  bossId: 'jaul',
  fromName: 'Ana',
  expiresInMs: 60_000,
};

describe('the boss room notices', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
  });

  it('asks into the room with one join, and declines with no message', () => {
    const { session, receive } = startSession();
    receive(INVITE);

    expect(session.snapshot.dailyBossInvite).toMatchObject({
      raisedAt: NOW,
      expiresAt: NOW + 60_000,
    });
    expect(answerBossNotice(session.snapshot, 'join-invite')).toEqual({
      message: { type: 'daily-boss-join', roomId: 'jaul-1', bossId: 'jaul' },
      notices: { dailyBossInvite: null },
    });
    expect(answerBossNotice(session.snapshot, 'decline-invite')?.message).toBeNull();
  });

  it('drops the invitation once the server puts the character in that room', () => {
    const { session, receive } = startSession();
    receive(INVITE);

    receive(room([true, true]));

    expect(session.snapshot.dailyBossInvite).toBeNull();
  });

  it('asks the host to start once every seat is ready', () => {
    const { session, receive } = startSession();

    receive(room([true]));
    receive(room([true, true, true]));
    expect(session.snapshot.dailyBossStartCall).toBeNull();

    receive(room([true, true, true, true]));

    expect(answerBossNotice(session.snapshot, 'start-fight')?.message).toEqual({
      type: 'daily-boss-start',
    });
  });

  it('doesn’t ask for a room first seen complete, or a member', () => {
    const { session, receive } = startSession();

    receive(room([true, true, true, true]));
    expect(session.snapshot.dailyBossStartCall).toBeNull();

    receive(room([true, true, true, false], { youId: 2 }));
    receive(room([true, true, true, true], { youId: 2 }));
    expect(session.snapshot.dailyBossStartCall).toBeNull();
  });

  it('asks again only after the room was incomplete', () => {
    const { session, receive } = startSession();
    receive(room([true, true, true, false]));
    receive(room([true, true, true, true]));
    session.snapshot.dailyBossStartCall = null;

    receive(room([true, true, true, true]));
    expect(session.snapshot.dailyBossStartCall).toBeNull();

    receive(room([true, true, true, false]));
    receive(room([true, true, true, true]));
    expect(session.snapshot.dailyBossStartCall).toEqual({
      roomId: 'jaul-1',
      change: null,
      raisedAt: NOW,
    });
  });

  it('takes the question back with its reason, and starts nothing', () => {
    const { session, receive } = startSession();
    receive(room([true, true, true, false]));
    receive(room([true, true, true, true]));

    receive(room([true, true, true]));

    expect(session.snapshot.dailyBossStartCall?.change).toEqual({ kind: 'left', name: 'Di' });
    expect(answerBossNotice(session.snapshot, 'start-fight')).toBeNull();
  });

  it('counts the fewest seats of a room that runs several bosses', () => {
    const { session, receive } = startSession();
    const chain = room([true]);
    Object.assign(chain.room as object, { itinerary: ['gnomevil', 'jaul'] });

    receive(chain);

    expect(session.snapshot.dailyBossRoom?.seats).toBe(4);
  });

  it('drops the question once the room leaves', () => {
    const { session, receive } = startSession();
    receive(room([true, true, true, false]));
    receive(room([true, true, true, true]));

    receive(room([true, true, true, true], { departing: true }));

    expect(session.snapshot.dailyBossStartCall).toBeNull();
  });
});
