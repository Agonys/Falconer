import { createSessionState, type SessionState } from '@core/session/SessionState';
import { toHuntEntryView } from '@main/game/toHuntEntryView';
import { describe, expect, it } from 'vitest';

function partyOf(leaderId: number, ids: number[]): SessionState['party'] {
  const members = ids.map((id) => ({ id })) as NonNullable<SessionState['party']>['members'];

  return { leaderId, members, sharedCosts: null, kickVote: null };
}

describe('toHuntEntryView', () => {
  it.each([
    ['none', null],
    ['none', partyOf(7, [7])],
    ['leader', partyOf(7, [7, 8])],
    ['member', partyOf(8, [7, 8])],
  ] as const)('reads the role %s', (role, party) => {
    const state = { ...createSessionState(), playerId: 7, party };

    expect(toHuntEntryView(state, null).place.partyRole).toBe(role);
  });

  it('is the same view until something in it changes', () => {
    const state = { ...createSessionState(), scenarioId: 'main-city' };
    const view = toHuntEntryView(state, null);
    state.gold = 5;

    expect(toHuntEntryView(state, view)).toBe(view);

    state.huntEntry = { ...state.huntEntry, leavingAt: 5 };

    expect(toHuntEntryView(state, view)).toMatchObject({ leavingAt: 5 });
  });
});
