/** One character on the friends list, as the game's `vip-list` and `vip-status` tell it. */
export interface Friend {
  name: string;
  isOnline: boolean;
  /** null when the game didn't say. */
  level: number | null;
  /** As the game writes it (`knight`); null when it didn't say. */
  vocation: string | null;
  /** In ms since 1970; null while online, or when the game didn't say. */
  lastSeenAt: number | null;
}

/** The character's friends and ignored names, and the last line that refused a social click. */
export interface Social {
  /** null until `vip-list` came. */
  friends: Friend[] | null;
  /** null until `ignore-list` came. */
  ignored: string[] | null;
  /** How many came this session: a new one even when the line is the same. */
  refusal: { text: string; count: number } | null;
}

export function createSocial(): Social {
  return { friends: null, ignored: null, refusal: null };
}
