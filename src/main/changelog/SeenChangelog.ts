/** `changelog-seen.json`: the newest changelog version the player has had shown to them. */
export interface SeenChangelog {
  version: string | null;
}

export function sanitizeSeenChangelog(stored: unknown): SeenChangelog {
  const { version } = Object(stored) as { version?: unknown };
  const isVersion = typeof version === 'string' && /^\d+\.\d+\.\d+$/.test(version);

  return { version: isVersion ? version : null };
}
