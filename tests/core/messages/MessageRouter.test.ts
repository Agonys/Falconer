import { defineHandler } from '@core/messages/defineHandler';
import { MESSAGE_HANDLERS } from '@core/messages/handlers';
import { type MessageProblem, MessageProblems } from '@core/messages/MessageProblems';
import { MessageRouter } from '@core/messages/MessageRouter';
import type { GameMessage } from '@core/protocol/messageTypes';
import { createSessionState } from '@core/session/SessionState';
import { describe, expect, it } from 'vitest';

function create(handlers = MESSAGE_HANDLERS) {
  const reported: MessageProblem[] = [];
  const problems = new MessageProblems();
  problems.report = (problem) => reported.push(problem);
  const router = new MessageRouter(handlers, problems);
  const state = createSessionState();
  const dispatch = (message: GameMessage) => router.dispatch(message, state);
  const summary = () => reported.map(({ kind, type }) => `${kind} ${type}`);

  return { dispatch, state, summary };
}

describe('MessageRouter', () => {
  it('runs the other handlers and messages after one that throws', () => {
    const { dispatch, state, summary } = create([
      defineHandler('player-stats', () => {
        throw new Error('broken');
      }),
      defineHandler('player-stats', (_, session) => {
        session.gold = (session.gold ?? 0) + 1;
      }),
    ]);

    expect(dispatch({ type: 'player-stats' })).toBe(true);
    expect(dispatch({ type: 'player-stats' })).toBe(true);
    expect(state.gold).toBe(2);
    expect(summary()).toEqual(['failed player-stats']);
  });

  it('counts a message whose shape changed, once for all its handlers', () => {
    const { dispatch, summary } = create();

    dispatch({ type: 'player-inventory', items: [], equipment: {} });
    dispatch({ type: 'party-update', members: [{ characterId: 1 }] });
    dispatch({ type: 'creature-appear', being: {} });

    expect(summary()).toEqual([
      'unread player-inventory',
      'unread party-update',
      'unread creature-appear',
    ]);
  });

  it('counts nothing for a message it has no use for', () => {
    const { dispatch, summary } = create();

    dispatch({ type: 'welcome', playerId: 5 });
    dispatch({ type: 'depot-update', slots: [] });
    dispatch({ type: 'creature-hit', attackerId: 9, value: 10 });
    dispatch({ type: 'party-update', members: [] });
    dispatch({ type: 'hunt-pending', hunt: null });
    dispatch({ type: 'nothing-reads-this' });

    expect(summary()).toEqual([]);
  });
});
