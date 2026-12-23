import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { describe, expect, it } from 'vitest';

function receive(message: GameMessage) {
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
  send(message);

  return session.snapshot.bosstiary;
}

const BANE = {
  id: 'facelessBane',
  name: 'Faceless Bane',
  outfitId: 1119,
  outfitColors: { head: 0, body: 2, legs: 95, feet: 97 },
  rarity: 2,
  kills: 5,
  stars: 1,
  nextStarAt: 20,
  classification: 2,
  daily: true,
  boosted: false,
  pattern: 1,
};

describe('the bosstiary', () => {
  it('keeps each boss, and leaves out a broken one', () => {
    const bosses = [BANE, { ...BANE, id: 'jaul', nextStarAt: null }, { id: 'broken' }];

    const bosstiary = receive({ type: 'bosstiary', points: 29, killsTotal: 30, bosses });

    expect(bosstiary).toMatchObject({ points: 29, kills: 30 });
    expect(bosstiary?.bosses).toEqual([
      {
        id: 'facelessBane',
        name: 'Faceless Bane',
        outfitId: 1119,
        outfitColors: BANE.outfitColors,
        outfitAddons: 0,
        kills: 5,
        stars: 1,
        nextStarAt: 20,
        classification: 2,
        defaultStars: 1,
      },
      expect.objectContaining({ id: 'jaul', nextStarAt: null }),
    ]);
  });

  it('ignores a message without its list', () => {
    expect(receive({ type: 'bosstiary', points: 29, killsTotal: 30 })).toBeNull();
  });
});
