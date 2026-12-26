import type { Party, SessionState } from '@core/session/SessionState';
import type { PartyCard, PartyCosts } from '@shared/views/Social';

/** As the game's party window counts it: an equal part of what was spent, less one's own. */
function toPartyCosts({ members, sharedCosts }: Party, playerId: number | null): PartyCosts {
  const isShared = sharedCosts?.isActive === true;
  const spenders = members.filter((member) => member.spentGold !== null);
  const total = spenders.reduce((sum, member) => sum + (member.spentGold ?? 0), 0);
  const averageGold = isShared && spenders.length > 0 ? Math.round(total / spenders.length) : null;
  const ownSpent = members.find((member) => member.id === playerId)?.spentGold ?? 0;
  const pending = sharedCosts?.offerKind === 'off' ? 'stopping' : 'sharing';

  return {
    isShared,
    waitingFor: sharedCosts?.isOfferPending ? pending : null,
    isInHunt: sharedCosts?.isInHunt === true,
    averageGold,
    ownGold: averageGold === null ? 0 : averageGold - ownSpent,
  };
}

/**
 * What the Social screen shows of the party; `previous` itself while nothing it shows changed
 * (the game says `party-update` with every hit point).
 */
export function toPartyCard(state: SessionState, previous: PartyCard | null): PartyCard | null {
  const { party, playerId } = state;
  if (!party) return null;

  const card: PartyCard = {
    members: party.members.map(({ id, name, level, vocation }) => ({
      id,
      name,
      level,
      vocation,
      isLeader: id === party.leaderId,
      isSelf: id === playerId,
    })),
    isLeader: party.leaderId !== null && party.leaderId === playerId,
    isFollowingLeader: party.members.some(({ id, followsLeader }) => {
      return id === playerId && followsLeader;
    }),
    costs: toPartyCosts(party, playerId),
    kickVote: party.kickVote,
  };

  return JSON.stringify(card) === JSON.stringify(previous) ? previous : card;
}
