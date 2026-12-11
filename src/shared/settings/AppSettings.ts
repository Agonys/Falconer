/** Frame-rate limits offered in Settings; 0 leaves the game's own (60). */
export const FRAME_RATE_LIMITS = [0, 30, 20, 15] as const;

export type FrameRateLimit = (typeof FRAME_RATE_LIMITS)[number];

/** Spell effect opacities offered in Settings, in percent; 0 leaves each game view's own. */
export const SPELL_EFFECT_OPACITIES = [0, 100, 70, 50, 30] as const;

export type SpellEffectOpacity = (typeof SPELL_EFFECT_OPACITIES)[number];

/** What every game view gets: its page tweaks apply them. */
export interface GameViewSettings {
  /** Damage, healing and experience numbers, spell words and speech over the map. */
  floatingTexts: boolean;
  /** Darkness below ground and in caves, and the light of characters, items and spells. */
  lighting: boolean;
  /** How see-through spell effects and missiles are: the game's own option, for every view. */
  spellEffectOpacity: SpellEffectOpacity;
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
  gameViews: {
    floatingTexts: true,
    lighting: true,
    spellEffectOpacity: 0,
    frameRateLimit: 0,
    showFrameRate: false,
  },
};

export function isSpellEffectOpacity(value: unknown): value is SpellEffectOpacity {
  return SPELL_EFFECT_OPACITIES.some((opacity) => opacity === value);
}

export function isFrameRateLimit(value: unknown): value is FrameRateLimit {
  return FRAME_RATE_LIMITS.some((limit) => limit === value);
}
