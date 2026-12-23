import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

export interface InvitedPlayer {
  /** null: the invited player has no character yet. */
  name: string | null;
  atMs: number;
}

/** The account's invites, as the site's `/api/referrals` says. */
export interface ReferralSummary {
  /** The share of an invited player's coin purchase that is earned: 0.1 is 10%. */
  rate: number;
  /** false: invites are recorded, but the server pays nothing now. */
  isPaying: boolean;
  invitedTotal: number;
  coinsEarned: number;
  /** The most recent ones: may be fewer than `invitedTotal`. */
  invited: InvitedPlayer[];
}

function isInvitedEntry(entry: unknown): entry is { name?: string | null; atMs: number } {
  if (!isRecord(entry) || !isFiniteNumber(entry.atMs)) return false;

  return entry.name === null || entry.name === undefined || isString(entry.name);
}

/** null when a field isn't what the game's own window reads. */
export function readReferralSummary(body: unknown): ReferralSummary | null {
  if (!isRecord(body)) return null;

  const { rate, enabled, invitedTotal, coinsEarned, invited } = body;
  if (!isFiniteNumber(rate) || typeof enabled !== 'boolean') return null;
  if (!isFiniteNumber(invitedTotal) || !isFiniteNumber(coinsEarned)) return null;
  if (!Array.isArray(invited) || !invited.every(isInvitedEntry)) return null;

  return {
    rate,
    isPaying: enabled,
    invitedTotal,
    coinsEarned,
    invited: invited.map(({ name, atMs }) => ({ name: name ?? null, atMs })),
  };
}
