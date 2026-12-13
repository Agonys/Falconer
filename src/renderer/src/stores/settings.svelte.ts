import { Logger } from '@renderer/utils/Logger';

/**
 * Whether the Settings window is open. Its pages and values come with the feature manifests
 * (step C6, docs/features.md).
 */
class SettingsStore {
  isOpen = $state(false);

  open(): void {
    this.isOpen = true;
    Logger.info('settings opened');
  }

  close(): void {
    if (!this.isOpen) return;

    this.isOpen = false;
    Logger.info('settings closed');
  }
}

export const settingsStore = new SettingsStore();
