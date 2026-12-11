import { type AppSettings, isFrameRateLimit } from '@shared/settings/AppSettings';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Strict: what the Settings window sends to be saved must already be complete and valid. */
export function isAppSettings(value: unknown): value is AppSettings {
  if (!isRecord(value) || !isRecord(value.gameViews)) return false;

  const { lighting, frameRateLimit, showFrameRate } = value.gameViews;

  return (
    typeof lighting === 'boolean' &&
    isFrameRateLimit(frameRateLimit) &&
    typeof showFrameRate === 'boolean'
  );
}
