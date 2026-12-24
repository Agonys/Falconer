import type { HuntEntry } from '@core/hunt/HuntEntry';
import { MESSAGE_HANDLERS } from '@core/messages/handlers';
import { MessageRouter } from '@core/messages/MessageRouter';
import type { GameMessage } from '@core/protocol/messageTypes';
import { createSessionState } from '@core/session/SessionState';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const router = new MessageRouter(MESSAGE_HANDLERS);
const HUNT = { huntId: 'rat-hunt', tier: 2 };

function teamMessage(fields: Record<string, unknown> = {}): GameMessage {
  const member = { level: 250, vocation: 'druid', accepted: false, arrived: false, leader: false };

  return {
    type: 'hunt-team-invited',
    leaderName: 'Aldric',
    ...HUNT,
    members: [
      { ...member, name: 'Aldric', accepted: true, leader: true },
      { ...member, name: 'Brynja' },
    ],
    canAnswer: false,
    youAccepted: true,
    youLead: true,
    ...fields,
  };
}

const declined: GameMessage = {
  type: 'system-message',
  text: 'Brynja declined the team hunt. The hunt was cancelled.',
  template: '{name} declined the team hunt. The hunt was cancelled.',
  params: { name: 'Brynja' },
};
const invited: GameMessage = { type: 'party-invited', fromId: 5, fromName: 'Aldric', members: [] };

function play(...messages: GameMessage[]): HuntEntry {
  const state = createSessionState();
  for (const message of messages) router.dispatch(message, state);

  return state.huntEntry;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000);
});
afterEach(() => vi.useRealTimers());

describe('a hunt about to start', () => {
  it('knows who accepted and who leads', () => {
    const { team } = play(teamMessage());

    expect(team).toMatchObject({ ...HUNT, isLeader: true, canAnswer: false, isChange: false });
    expect(team?.members.map(({ hasAccepted }) => hasAccepted)).toEqual([true, false]);
  });

  it('ignores a team with a member it cannot read', () => {
    expect(play(teamMessage({ members: [{ name: 'Aldric' }] })).team).toBeNull();
  });

  it('keeps the walk when a login puts the character in the city after it', () => {
    const entry = play(
      { type: 'hunt-pending', hunt: HUNT },
      { type: 'instance-enter', scenarioId: 'main-city' },
    );

    expect(entry.walkingTo).toEqual(HUNT);
  });

  it('is over once the hunt begins', () => {
    const entry = play(
      teamMessage(),
      { type: 'hunt-pending', hunt: HUNT },
      { type: 'hunt-team-invite-cancelled' },
      { type: 'hunt-pending', hunt: null },
      { type: 'instance-enter', scenarioId: 'rat-hunt' },
    );

    expect(entry).toMatchObject({ team: null, walkingTo: null, leavingAt: null, refusal: null });
  });

  it('counts down out of the old hunt until the next one', () => {
    const leaving: GameMessage = { type: 'hunt-leave-pending', remainingMs: 5_000 };

    expect(play(leaving).leavingAt).toBe(6_000);
    expect(play(leaving, { type: 'instance-enter', scenarioId: 'x' }).leavingAt).toBeNull();
  });
});

describe('a hunt that does not start', () => {
  it('keeps the reason after the walk is called off', () => {
    const entry = play(teamMessage(), { type: 'hunt-team-invite-cancelled' }, declined, {
      type: 'hunt-pending',
      hunt: null,
    });

    expect(entry).toMatchObject({ team: null, refusal: declined.text });
  });

  it('drops the reason once another hunt is asked for', () => {
    expect(play(declined, teamMessage()).refusal).toBeNull();
    expect(play(declined, { type: 'hunt-pending', hunt: HUNT }).refusal).toBeNull();
  });

  it('leaves other server lines alone', () => {
    expect(play({ type: 'system-message', text: 'You advanced.' }).refusal).toBeNull();
  });
});

describe('a party invitation', () => {
  it('is over once in the party of who asked, not in another', () => {
    const party = (id: number): GameMessage => ({
      type: 'party-update',
      leaderId: id,
      members: [{ id }],
    });

    expect(play(invited, party(9)).partyInvite?.fromName).toBe('Aldric');
    expect(play(invited, party(5)).partyInvite).toBeNull();
  });

  it('from another world is over once in the party of who asked, by name', () => {
    const offered: GameMessage = { type: 'transfer-offer', fromName: 'Aldric' };
    const party = (name: string): GameMessage => ({
      type: 'party-update',
      leaderId: 9,
      members: [{ id: 9, name }],
    });

    expect(play(offered, party('Brynja')).transferOffer).toEqual({ fromName: 'Aldric' });
    expect(play(offered, party('Aldric')).transferOffer).toBeNull();
  });
});
