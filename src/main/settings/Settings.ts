import type { Logger } from '@main/logging/logger';
import type { AppSettings } from '@shared/settings/AppSettings';

/** What `Settings` needs from its file. */
export interface SettingsFile {
  load(): AppSettings;
  save(settings: AppSettings): void;
}

type SettingsListener = (settings: AppSettings) => void;

/** The app's settings while it runs: read once, then changed by the Settings window. */
export class Settings {
  private settings: AppSettings;

  private readonly listeners: SettingsListener[] = [];

  constructor(
    private readonly file: SettingsFile,
    private readonly logger: Logger,
  ) {
    this.settings = file.load();
  }

  get current(): AppSettings {
    return this.settings;
  }

  onChange(listener: SettingsListener): void {
    this.listeners.push(listener);
  }

  /**
   * Applied at once, then saved: a file that can't be written leaves the change on until a
   * restart, and the save's error goes to the caller.
   */
  replace(settings: AppSettings): void {
    if (JSON.stringify(settings) === JSON.stringify(this.settings)) return;

    this.logger.info('settings changed', settings);
    this.settings = settings;
    for (const listener of this.listeners) listener(settings);
    this.file.save(settings);
  }
}
