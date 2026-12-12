import { DEFAULT_APP_SETTINGS, type GameViewSettings } from '@shared/settings/AppSettings';

type SettingsListener = (settings: GameViewSettings) => void;

/** The game view settings, as main last sent them to the page. */
export class PageSettings {
  private settings: GameViewSettings = DEFAULT_APP_SETTINGS.gameViews;

  private readonly listeners: SettingsListener[] = [];

  get current(): GameViewSettings {
    return this.settings;
  }

  /** Now, and again on every change. */
  onChange(listener: SettingsListener): void {
    this.listeners.push(listener);
    listener(this.settings);
  }

  apply(settings: GameViewSettings): void {
    this.settings = settings;
    for (const listener of this.listeners) listener(settings);
  }
}

export const pageSettings = new PageSettings();
