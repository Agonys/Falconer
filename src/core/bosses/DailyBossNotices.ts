/** Someone asked the character into their boss room (`daily-boss-invited`). */
export interface DailyBossInvite {
  roomId: string;
  bossId: string;
  fromName: string;
  /** When the server stops letting them in (ms since 1970, this machine's clock). */
  expiresAt: number;
  /** When it came (ms since 1970). */
  raisedAt: number;
}

/** Why the "Everyone is ready" question was taken back. */
export interface DailyBossStartChange {
  kind: 'left' | 'unready' | 'changed';
  /** Who left, or is no longer ready; null for another change. */
  name: string | null;
}

/** The host's "Everyone is ready", or what took it back. */
export interface DailyBossStartCall {
  roomId: string;
  /** null while the room still waits for the host's Start. */
  change: DailyBossStartChange | null;
  /** When the question, or what took it back, came up (ms since 1970). */
  raisedAt: number;
}
