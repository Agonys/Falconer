import { answerHuntEntry } from '@core/hunt/answerHuntEntry';
import { createHuntEntry, type HuntEntry, type TeamHunt } from '@core/hunt/HuntEntry';
import { describe, expect, it } from 'vitest';

const team: TeamHunt = {
  huntId: 'rat-hunt',
  tier: 0,
  leaderName: 'Aldric',
  members: [],
  canAnswer: true,
  isLeader: false,
  isChange: false,
};
const partyInvite = { fromId: 5, fromName: 'Aldric', members: [] };

function entryWith(fields: Partial<HuntEntry>): HuntEntry {
  return { ...createHuntEntry(), ...fields };
}

describe('answerHuntEntry', () => {
  it.each([
    ['accept-party', { type: 'party-respond', accept: true }],
    ['accept-party-and-proposals', { type: 'party-respond', accept: true, followLeader: true }],
    ['decline-party', { type: 'party-respond', accept: false }],
  ] as const)('%s sends one party-respond, once', (answer, message) => {
    const answered = answerHuntEntry(entryWith({ partyInvite }), answer);

    expect(answered?.message).toEqual(message);
    expect(answered && answerHuntEntry(answered.entry, answer)).toBeNull();
  });

  it.each([
    ['accept-transfer', true],
    ['decline-transfer', false],
  ] as const)('%s sends one transfer-respond, once', (answer, accept) => {
    const transferOffer = { fromName: 'Aldric' };
    const answered = answerHuntEntry(entryWith({ transferOffer }), answer);

    expect(answered?.message).toEqual({ type: 'transfer-respond', fromName: 'Aldric', accept });
    expect(answered && answerHuntEntry(answered.entry, answer)).toBeNull();
  });

  it.each([
    ['accept-hunt', true],
    ['decline-hunt', false],
  ] as const)('%s sends one hunt-team-respond, once', (answer, accept) => {
    const answered = answerHuntEntry(entryWith({ team }), answer);

    expect(answered?.message).toEqual({ type: 'hunt-team-respond', accept });
    expect(answered && answerHuntEntry(answered.entry, answer)).toBeNull();
  });

  it('cancels a hunt on its way, and nothing when there is none', () => {
    const walking = entryWith({ walkingTo: { huntId: 'rat-hunt', tier: 0 } });

    expect(answerHuntEntry(walking, 'cancel-hunt')?.message).toEqual({ type: 'cancel-hunt' });
    expect(answerHuntEntry(createHuntEntry(), 'cancel-hunt')).toBeNull();
  });

  it('dismisses the reason without a word to the game', () => {
    const answered = answerHuntEntry(entryWith({ refusal: 'No.' }), 'dismiss-refusal');

    expect(answered).toMatchObject({ message: null, entry: { refusal: null } });
  });
});
