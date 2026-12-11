/** Frame-rate limits offered in Settings; 0 leaves the game's own (60). */
export const FRAME_RATE_LIMITS = [0, 30, 20, 15] as const;

export type FrameRateLimit = (typeof FRAME_RATE_LIMITS)[number];

/** What every game view gets: its page tweaks apply them. */
export interface GameViewSettings {
  /** Damage, healing and experience numbers, spell words and speech over the map. */
  floatingTexts: boolean;
  /** Darkness below ground and in caves, and the light of characters, items and spells. */
  lighting: boolean;
  frameRateLimit: FrameRateLimit;
  /** A frames-per-second counter in the corner of every game view. */
  showFrameRate: boolean;
}

/** settings.json in the data folder, changed in the Settings window. */
export interface AppSettings {
  gameViews: GameViewSettings;
}

/** A first start, or a file that can't be read. */
export const DEFAULT_APP_SETTINGS: AppSettings = {
  gameViews: { floatingTexts: true, lighting: true, frameRateLimit: 0, showFrameRate: false },
};

export function isFrameRateLimit(value: unknown): value is FrameRateLimit {
  return FRAME_RATE_LIMITS.some((limit) => limit === value);
}
