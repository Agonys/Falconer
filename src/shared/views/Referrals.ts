/** What the referral window shows: `@core/social`'s summary and the character's invite link. */
export interface ReferralsView {
  link: string;
  /** The share of an invited player's coin purchase that is earned: 0.1 is 10%. */
  rate: number;
  /** false: invites are recorded, but the server pays nothing now. */
  isPaying: boolean;
  invitedTotal: number;
  coinsEarned: number;
  /** The most recent ones; a null name has no character yet. */
  invited: { name: string | null; atMs: number }[];
}
