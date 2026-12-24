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

  it('counts no rooms before the player asked for them', () => {
    const { session, receive } = startSession();

    receive({ type: 'daily-boss-rooms', bossId: 'jaul', rooms: [{}] });

    expect(session.snapshot.dailyBossRooms).toBeNull();
  });

  it('counts a boss’s rooms, leaving out those of a chain of bosses', () => {
    const { session, receive } = startSession();
    session.snapshot.dailyBossRooms = {};

    receive({
      type: 'daily-boss-rooms',
      bossId: 'jaul',
      rooms: [{}, { itinerary: ['jaul'] }, { itinerary: ['jaul', 'drume'] }],
    });
    receive({ type: 'daily-boss-rooms', bossId: 'drume', rooms: 'none' });

    expect(session.snapshot.dailyBossRooms).toEqual({ jaul: 2 });
  });
});
