import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { describe, expect, it } from 'vitest';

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

const ROD = { itemId: 28544, name: 'training rod', recommended: true };

describe('daily reward messages', () => {
  it('keeps the offer until it is claimed', () => {
    const { session, send } = startSession();

    send({ type: 'daily-reward-offer', choices: [ROD] });
    expect(session.snapshot.dailyReward).toEqual({ choices: [ROD], claimSentAt: null });

    send({ type: 'daily-reward-claimed', itemId: ROD.itemId });
    expect(session.snapshot.dailyReward).toBeNull();
  });

  it.each([
    { wrong: 'no choices', choices: [] },
    { wrong: 'not a list', choices: 'rod' },
    { wrong: 'a choice without its name', choices: [{ itemId: 1, recommended: true }] },
  ])('ignores an offer with $wrong', ({ choices }) => {
    const { session, send } = startSession();

    send({ type: 'daily-reward-offer', choices });
    expect(session.snapshot.dailyReward).toBeNull();
  });
});
