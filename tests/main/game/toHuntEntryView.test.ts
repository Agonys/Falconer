import { createSessionState, type SessionState } from '@core/session/SessionState';
import { toHuntEntryView } from '@main/game/hunt/toHuntEntryView';
import { afterEach, describe, expect, it, vi } from 'vitest';

function partyOf(leaderId: number, ids: number[]): SessionState['party'] {
  const members = ids.map((id) => ({ id })) as NonNullable<SessionState['party']>['members'];

  return { leaderId, members, sharedCosts: null, kickVote: null };
}

describe('toHuntEntryView', () => {
  afterEach(() => vi.useRealTimers());

  it.each([
    ['none', 'no party', null],
    ['none', 'a party of one', partyOf(7, [7])],
    ['leader', 'a party it leads', partyOf(7, [7, 8])],
    ['member', 'a party another leads', partyOf(8, [7, 8])],
  ] as const)('reads the role %s from %s', (role, _case, party) => {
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

  it('keeps the time a notice was raised while the server says it again', () => {
    vi.useFakeTimers({ now: 1000 });
    const state = createSessionState();
    const team = {
      huntId: 'rat-hunt',
      tier: 0,
      leaderName: 'Ana',
      members: [],
      canAnswer: true,
      isLeader: false,
      isChange: false,
    };
    state.huntEntry = { ...state.huntEntry, team };
    const raised = toHuntEntryView(state, null);
    expect(raised.raisedAt).toMatchObject({ team: 1000, refusal: 0 });

    vi.setSystemTime(5000);
    state.huntEntry = { ...state.huntEntry, team: { ...team, canAnswer: false }, refusal: 'No.' };
    const again = toHuntEntryView(state, raised);
    expect(again.raisedAt).toMatchObject({ team: 1000, refusal: 5000 });

    vi.setSystemTime(9000);
    state.huntEntry = { ...state.huntEntry, team: null };
    const gone = toHuntEntryView(state, again);
    state.huntEntry = { ...state.huntEntry, team };
    expect(toHuntEntryView(state, gone).raisedAt).toMatchObject({ team: 9000, refusal: 5000 });
  });
});
