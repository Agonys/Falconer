import { Settings } from '@main/settings/Settings';
import { type AppSettings, DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { describe, expect, it, vi } from 'vitest';

const UNLIT: AppSettings = {
  ...DEFAULT_APP_SETTINGS,
  gameViews: { ...DEFAULT_APP_SETTINGS.gameViews, lighting: false },
};

function createSettings(save: (settings: AppSettings) => void = () => undefined) {
  const file = { load: vi.fn(() => DEFAULT_APP_SETTINGS), save: vi.fn(save) };
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const settings = new Settings(file, logger);
  const listener = vi.fn();
  settings.onChange(listener);

  return { settings, file, listener };
}

describe('Settings.replace', () => {
  it('tells the listeners and saves the new settings', () => {
    const { settings, file, listener } = createSettings();
    settings.replace(UNLIT);

    expect(listener).toHaveBeenCalledWith(UNLIT);
    expect(file.save).toHaveBeenCalledWith(UNLIT);
  });

  it('does nothing when the settings are the same', () => {
    const { settings, file, listener } = createSettings();
    settings.replace({ ...DEFAULT_APP_SETTINGS, gameViews: { ...DEFAULT_APP_SETTINGS.gameViews } });

    expect(listener).not.toHaveBeenCalled();
    expect(file.save).not.toHaveBeenCalled();
  });

  describe('when the file cannot be written', () => {
    it('keeps the change on and throws for the caller to log', () => {
      const { settings, listener } = createSettings(() => {
        throw new Error('disk full');
      });

      expect(() => settings.replace(UNLIT)).toThrow('disk full');
      expect(settings.current).toEqual(UNLIT);
      expect(listener).toHaveBeenCalledWith(UNLIT);
    });
  });
});
