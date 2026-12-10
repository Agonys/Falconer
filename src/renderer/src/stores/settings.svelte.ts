import { SETTINGS_PAGES } from '@renderer/definitions/settings';
import { log } from '@renderer/utils/log';

type SettingValue = boolean | string;

function createDefaultValues(): Record<string, SettingValue> {
  const values: Record<string, SettingValue> = {};

  for (const page of SETTINGS_PAGES) {
    for (const setting of page.settings) values[setting.key] = setting.defaultValue;
  }

  return values;
}

/** The Settings window's state. Prototype: values live in memory only. */
class SettingsStore {
  isOpen = $state(false);

  pageId = $state(SETTINGS_PAGES.at(0)?.id);

  values = $state<Record<string, SettingValue>>(createDefaultValues());

  open(): void {
    this.isOpen = true;
    log.info('settings opened');
  }

  close(): void {
    if (!this.isOpen) return;

    this.isOpen = false;
    log.info('settings closed');
  }

  set(key: string, value: SettingValue): void {
    this.values[key] = value;
  }
}

export const settingsStore = new SettingsStore();
