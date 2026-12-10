import { SETTINGS_PAGES } from '@renderer/definitions/settings';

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
  }

  close(): void {
    this.isOpen = false;
  }

  set(key: string, value: SettingValue): void {
    this.values[key] = value;
  }
}

export const settingsStore = new SettingsStore();
