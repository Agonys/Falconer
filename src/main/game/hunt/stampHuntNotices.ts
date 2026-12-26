import type { HuntEntry } from '@core/hunt/HuntEntry';
import type { HuntEntryView, HuntNotice } from '@shared/views/HuntEntry';

/**
 * What makes each notice the same one: the server says some again while they stay up (the team
 * hunt at every acceptance), and their time must not move. null: it isn't up.
 */
const IDENTITIES: Readonly<Record<HuntNotice, (entry: HuntEntry) => string | null>> = {
  partyInvite: ({ partyInvite }) => partyInvite && `${partyInvite.fromId}`,
  transferOffer: ({ transferOffer }) => transferOffer?.fromName ?? null,
  team: ({ team }) => team && `${team.huntId}:${team.tier}:${team.isChange}`,
  walkingTo: ({ walkingTo }) => walkingTo && `${walkingTo.huntId}:${walkingTo.tier}`,
  leavingAt: ({ leavingAt }) => (leavingAt === null ? null : 'leaving'),
  refusal: ({ refusal }) => refusal,
  costsOffer: ({ costsOffer }) => costsOffer && `${costsOffer.kind}:${costsOffer.fromName}`,
  kickVote: ({ kickVote }) => kickVote && `${kickVote.fromName}:${kickVote.targetName}`,
};

/** When each notice now up was raised (ms since 1970); 0 for one that isn't up. */
export function stampHuntNotices(
  entry: HuntEntry,
  previous: HuntEntryView | null,
): HuntEntryView['raisedAt'] {
  const now = Date.now();
  const stamp = (notice: HuntNotice): number => {
    const identity = IDENTITIES[notice](entry);
    if (identity === null) return 0;

    const isStillUp = previous !== null && IDENTITIES[notice](previous) === identity;

    return isStillUp ? previous.raisedAt[notice] : now;
  };

  return {
    partyInvite: stamp('partyInvite'),
    transferOffer: stamp('transferOffer'),
    team: stamp('team'),
    walkingTo: stamp('walkingTo'),
    leavingAt: stamp('leavingAt'),
    refusal: stamp('refusal'),
    costsOffer: stamp('costsOffer'),
    kickVote: stamp('kickVote'),
  };
}
