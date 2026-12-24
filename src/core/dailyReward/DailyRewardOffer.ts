export interface DailyRewardChoice {
  itemId: number;
  name: string;
  /** For the character's vocation. */
  recommended: boolean;
}

/** The day's training weapon, not claimed yet. */
export interface DailyRewardOffer {
  choices: DailyRewardChoice[];
  /** When `claim-daily-reward` was last sent over our socket; null before. */
  claimSentAt: number | null;
}
