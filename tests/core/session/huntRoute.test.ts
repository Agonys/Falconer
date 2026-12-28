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

describe('the saved hunt route', () => {
  it('keeps the stops and the running one', () => {
    const { session, send } = startSession();
    send({ type: 'hunt-route', stops: [{ huntId: 'rat-hunt', tier: 2 }], active: 0 });

    expect(session.snapshot.huntRoute).toEqual({
      stops: [{ huntId: 'rat-hunt', tier: 2 }],
      active: 0,
    });
  });

  it('keeps the last one when a stop or `active` is wrong', () => {
    const { session, send } = startSession();
    send({ type: 'hunt-route', stops: [], active: null });
    send({ type: 'hunt-route', stops: [{ huntId: 'rat-hunt' }], active: null });
    send({ type: 'hunt-route', stops: [] });

    expect(session.snapshot.huntRoute).toEqual({ stops: [], active: null });
  });
});

describe('the hunt route being run', () => {
  const stops = [{ huntId: 'rat-hunt', tier: 2 }];
  const run = (lapAt: number, changing = false) => ({
    type: 'hunt-route-run',
    run: { stops, current: 0, lapAt, lapTotal: 40, changing },
  });

  it('times a lap heard from its start', () => {
    const { session, send } = startSession();
    send(run(0));
    const startedAt = session.snapshot.huntRouteRun?.lapStartedAt;
    send(run(18));
    send(run(40, true));

    expect(startedAt).toEqual(expect.any(Number));
    expect(session.snapshot.huntRouteRun?.lapStartedAt).toBe(startedAt);
    expect(session.snapshot.huntRouteRun?.tiers).toEqual([2]);
  });

  it('gives no start to a lap joined half way', () => {
    const { session, send } = startSession();
    send(run(18));
    send(run(20));

    expect(session.snapshot.huntRouteRun?.lapStartedAt).toBeNull();
  });
});
