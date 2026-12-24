import type { GameMessage } from '@core/protocol/messageTypes';
import type { HuntEntry, HuntEntryAnswer } from './HuntEntry';

interface Answered {
  /** The one message the click sends; null when there is nothing to tell the game. */
  message: GameMessage | null;
  /** The entry after it, as the game's own page takes it: a second click sends nothing. */
  entry: HuntEntry;
}

/** The player's click on a notice; null when what it answers is gone. */
export function answerHuntEntry(entry: HuntEntry, answer: HuntEntryAnswer): Answered | null {
  const { partyInvite, transferOffer, team, walkingTo, costsOffer, kickVote } = entry;

  switch (answer) {
    case 'accept-party':
    case 'accept-party-and-proposals':
    case 'decline-party': {
      if (!partyInvite) return null;

      const followsLeader = answer === 'accept-party-and-proposals';
      const message = { type: 'party-respond', accept: answer !== 'decline-party' };

      return {
        message: followsLeader ? { ...message, followLeader: true } : message,
        entry: { ...entry, partyInvite: null },
      };
    }
    case 'accept-transfer':
    case 'decline-transfer': {
      if (!transferOffer) return null;

      const { fromName } = transferOffer;

      return {
        message: { type: 'transfer-respond', fromName, accept: answer === 'accept-transfer' },
        entry: { ...entry, transferOffer: null },
      };
    }
    case 'accept-hunt':
      if (!team?.canAnswer) return null;

      return {
        message: { type: 'hunt-team-respond', accept: true },
        entry: { ...entry, team: { ...team, canAnswer: false } },
      };
    case 'decline-hunt':
      if (!team?.canAnswer) return null;

      return {
        message: { type: 'hunt-team-respond', accept: false },
        entry: { ...entry, team: null },
      };
    case 'cancel-hunt':
      // The server says when it is cancelled.
      return team || walkingTo ? { message: { type: 'cancel-hunt' }, entry } : null;
    case 'accept-costs':
    case 'decline-costs':
      if (!costsOffer) return null;

      return {
        message: { type: 'party-costs-respond', accept: answer === 'accept-costs' },
        entry: { ...entry, costsOffer: null },
      };
    case 'accept-kick':
    case 'decline-kick':
      if (!kickVote) return null;

      return {
        message: { type: 'party-kick-respond', accept: answer === 'accept-kick' },
        entry: { ...entry, kickVote: null },
      };
    case 'dismiss-refusal':
      return { message: null, entry: { ...entry, refusal: null } };
  }
}
