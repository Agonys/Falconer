import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isString } from '@core/utils/validators';

/** Another member proposes to share the hunt's costs, or to stop. */
export const costsOffered = defineHandler('party-costs-offered', (message, state) => {
  const { kind, fromName, expiresInMs } = message;
  if (kind !== 'on' && kind !== 'off') return false;
  if (!isString(fromName) || !isFiniteNumber(expiresInMs)) return false;

  const costsOffer = { kind, fromName, expiresAt: Date.now() + expiresInMs } as const;
  state.huntEntry = { ...state.huntEntry, costsOffer };
});

/** Declined, expired, withdrawn or ended: nothing to answer any more. */
export const costsCancelled = defineHandler('party-costs-cancelled', (_, state) => {
  state.huntEntry = { ...state.huntEntry, costsOffer: null };
});

export const kickVoteCalled = defineHandler('party-kick-vote', (message, state) => {
  const { targetName, fromName, expiresInMs } = message;
  if (!isString(targetName) || !isString(fromName) || !isFiniteNumber(expiresInMs)) return false;

  const kickVote = { targetName, fromName, expiresAt: Date.now() + expiresInMs };
  state.huntEntry = { ...state.huntEntry, kickVote };
});

export const kickVoteEnded = defineHandler('party-kick-vote-ended', (_, state) => {
  state.huntEntry = { ...state.huntEntry, kickVote: null };
});
