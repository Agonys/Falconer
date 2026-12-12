import {
  type AppSettings,
  DEFAULT_APP_SETTINGS,
  type GameViewSettings,
  isFrameRateLimit,
  isSpellEffectOpacity,
} from '@shared/settings/AppSettings';

function sanitizeGameViewSettings(stored: unknown): GameViewSettings {
  const {
    floatingTexts,
    lighting,
    spellEffectOpacity,
    rememberWindowPositions,
    minimizeButtons,
    simpleNavIcons,
    frameRateLimit,
    showFrameRate,
  } = Object(stored) as Record<string, unknown>;
  const defaults = DEFAULT_APP_SETTINGS.gameViews;

  return {
    floatingTexts: typeof floatingTexts === 'boolean' ? floatingTexts : defaults.floatingTexts,
    lighting: typeof lighting === 'boolean' ? lighting : defaults.lighting,
    spellEffectOpacity: isSpellEffectOpacity(spellEffectOpacity)
      ? spellEffectOpacity
      : defaults.spellEffectOpacity,
    rememberWindowPositions:
      typeof rememberWindowPositions === 'boolean'
        ? rememberWindowPositions
        : defaults.rememberWindowPositions,
    minimizeButtons:
      typeof minimizeButtons === 'boolean' ? minimizeButtons : defaults.minimizeButtons,
    simpleNavIcons: typeof simpleNavIcons === 'boolean' ? simpleNavIcons : defaults.simpleNavIcons,
    frameRateLimit: isFrameRateLimit(frameRateLimit) ? frameRateLimit : defaults.frameRateLimit,
    showFrameRate: typeof showFrameRate === 'boolean' ? showFrameRate : defaults.showFrameRate,
  };
}

/** Valid settings from anything: each field that is missing or wrong gets its default. */
export function sanitizeAppSettings(stored: unknown): AppSettings {
  const { gameViews } = Object(stored) as Record<string, unknown>;

  return { gameViews: sanitizeGameViewSettings(gameViews) };
}
