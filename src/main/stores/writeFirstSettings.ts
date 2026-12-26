import { readdirSync } from 'node:fs';
import { Logger } from '@main/logging/Logger';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import type { Stores } from './createStores';

/** Any of these means there were settings already, readable or not. */
function isSettingsFile(name: string): boolean {
  return (
    name === 'settings.json' ||
    name === 'settings.json.bak' ||
    name.startsWith('settings.json.unreadable-')
  );
}

function listFiles(folder: string): string[] {
  try {
    return readdirSync(folder);
  } catch {
    return [];
  }
}

/**
 * Settings are only saved once changed, so a player who never changed one has no file to tell them
 * from a new install. Every start of the app has written workspace.json: with it and no settings,
 * the first settings.json keeps what that player had by default (the daily reward's notification
 * on). A new install gets today's defaults, written at once so that its next start isn't taken
 * for an older one. Runs before the window loads, which writes workspace.json.
 */
export function writeFirstSettings(dataFolder: string, settings: Stores['settings']): void {
  const files = listFiles(dataFolder);
  if (files.some(isSettingsFile)) return;

  const hasRunBefore = files.some((name) => name.startsWith('workspace.json'));
  const { notifications } = DEFAULT_APP_SETTINGS;
  const dailyReward = { ...notifications.events.dailyReward, isOn: hasRunBefore };
  try {
    settings.save({
      ...DEFAULT_APP_SETTINGS,
      notifications: { ...notifications, events: { ...notifications.events, dailyReward } },
    });
  } catch (error) {
    Logger.error('the first settings.json could not be written', error);
  }
}
