import { answerHuntEntry } from '@core/hunt/answerHuntEntry';
import { MESSAGE_HANDLERS } from '@core/messages/handlers';
import { MessageRouter } from '@core/messages/MessageRouter';
import type { GameMessage } from '@core/protocol/messageTypes';
import { createSessionState, type SessionState } from '@core/session/SessionState';
import { createSocialMessage } from '@core/social/createSocialMessage';
import { toPartyCard } from '@main/game/social/toPartyCard';
import { isSocialActionRequest } from '@main/ipc/handlers/isSocialActionRequest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const router = new MessageRouter(MESSAGE_HANDLERS);
const PLAYER_ID = 2;

function update(sharedCosts: Record<string, unknown> = {}, fields = {}): GameMessage {
  const member = { level: 200, vocation: 'knight', healthPercent: 100, manaPercent: 100 };

  return {
    type: 'party-update',
    leaderId: 1,
    members: [
      { ...member, id: 1, name: 'Aldric' },
      { ...member, id: PLAYER_ID, name: 'Brynja', followsLeader: true },
      { ...member, id: 3, name: 'Cedar' },
    ],
    sharedCosts: {
      active: true,
      offerPending: false,
      inHunt: true,
      spent: [
        { id: 1, gold: 900 },
        { id: PLAYER_ID, gold: 100 },
        { id: 3, gold: 200 },
      ],
      ...sharedCosts,
    },
    ...fields,
  };
}

const offered: GameMessage = {
  type: 'party-costs-offered',
  kind: 'on',
  fromName: 'Aldric',
  expiresInMs: 30_000,
};
const vote: GameMessage = {
  type: 'party-kick-vote',
  targetId: 3,
  targetName: 'Cedar',
  fromName: 'Aldric',
  expiresInMs: 30_000,
};

function play(...messages: GameMessage[]): SessionState {
  const state = createSessionState();
  state.playerId = PLAYER_ID;
  for (const message of messages) router.dispatch(message, state);

  return state;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000);
});
afterEach(() => vi.useRealTimers());

describe('the party card', () => {
  it('marks the leader and oneself, and splits the costs as the game does', () => {
    const card = toPartyCard(play(update()), null);

    expect(card).toMatchObject({ isLeader: false, isFollowingLeader: true });
    expect(card?.members.map(({ isLeader, isSelf }) => [isLeader, isSelf])).toEqual([
      [true, false],
      [false, true],
      [false, false],
    ]);
    expect(card?.costs).toMatchObject({ isShared: true, averageGold: 400, ownGold: 300 });
  });

  it('says what a proposal waits for', () => {
    const state = play(update({ active: false, offerPending: true, offerKind: 'on' }));

    expect(toPartyCard(state, null)?.costs).toMatchObject({
      waitingFor: 'sharing',
      averageGold: null,
    });
  });

  it('is the same card while only health and damage change', () => {
    const state = play(update());
    const card = toPartyCard(state, null);
    router.dispatch(update(), state);

    expect(toPartyCard(state, card)).toBe(card);
  });

  it('is none without members', () => {
    expect(toPartyCard(play(update({}, { members: [] })), null)).toBeNull();
  });
});

describe('what the party asks', () => {
  it('keeps a proposal and a vote until they are over', () => {
    const { huntEntry } = play(offered, vote);

    expect(huntEntry.costsOffer).toEqual({ kind: 'on', fromName: 'Aldric', expiresAt: 31_000 });
    expect(huntEntry.kickVote?.targetName).toBe('Cedar');

    const over = play(
      offered,
      vote,
      { type: 'party-costs-cancelled', reason: 'lapsed' },
      { type: 'party-kick-vote-ended', outcome: 'failed', targetName: 'Cedar' },
    );

    expect(over.huntEntry).toMatchObject({ costsOffer: null, kickVote: null });
  });

  it('drops the proposal once it stops waiting, or the party is left', () => {
    const pending = update({ offerPending: true });

    expect(play(pending, offered, pending).huntEntry.costsOffer).not.toBeNull();
    expect(play(pending, offered, update()).huntEntry.costsOffer).toBeNull();
    expect(play(vote, update({}, { members: [] })).huntEntry.kickVote).toBeNull();
  });

  it('answers each with one message, once', () => {
    const { huntEntry } = play(offered, vote);
    const costs = answerHuntEntry(huntEntry, 'accept-costs');
    const kick = answerHuntEntry(huntEntry, 'decline-kick');

    expect(costs?.message).toEqual({ type: 'party-costs-respond', accept: true });
    expect(kick?.message).toEqual({ type: 'party-kick-respond', accept: false });
    expect(costs && answerHuntEntry(costs.entry, 'accept-costs')).toBeNull();
  });
});

describe('a click on the party card', () => {
  it.each([
    [{ type: 'party-leave' }, { type: 'party-leave' }],
    [{ type: 'party-share-costs' }, { type: 'party-costs-offer' }],
    [{ type: 'party-stop-costs' }, { type: 'party-costs-cancel' }],
    [
      { type: 'party-follow-leader', isOn: false },
      { type: 'party-follow-leader', on: false },
    ],
    [
      { type: 'party-promote', targetId: 3 },
      { type: 'party-pass-leader', targetId: 3 },
    ],
    [
      { type: 'party-kick', targetId: 3 },
      { type: 'party-kick', targetId: 3 },
    ],
  ] as const)('sends %o as the game does', (action, message) => {
    expect(isSocialActionRequest({ slotId: 'slot-1', action })).toBe(true);
    expect(createSocialMessage(action)).toEqual(message);
  });

  it('is refused without what it needs', () => {
    for (const action of [{ type: 'party-kick' }, { type: 'party-follow-leader' }, { type: 'x' }])
      expect(isSocialActionRequest({ slotId: 'slot-1', action })).toBe(false);
  });
});
