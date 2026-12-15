import type { AppSettings, GeneralSettings } from './AppSettings';

/** Settings read once at start: a change only applies from the next one. */
export type RestartSettings = Pick<GeneralSettings, 'lowEndDeviceMode'>;

export type RestartSettingKey = keyof RestartSettings;

const RESTART_SETTING_KEYS: readonly RestartSettingKey[] = ['lowEndDeviceMode'];

export function toRestartSettings(settings: AppSettings): RestartSettings {
  return { lowEndDeviceMode: settings.general.lowEndDeviceMode };
}

/**
 * The settings whose saved value isn't the one the app runs with. Changed and changed back is
 * nothing to restart for.
 */
export function findPendingRestart(
  running: RestartSettings,
  settings: AppSettings,
): RestartSettingKey[] {
  const saved = toRestartSettings(settings);

  return RESTART_SETTING_KEYS.filter((key) => saved[key] !== running[key]);
}
