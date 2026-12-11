import { sanitizeAppSettings } from '@main/settings/sanitizeAppSettings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { describe, expect, it } from 'vitest';

describe('sanitizeAppSettings', () => {
  it('keeps valid stored settings', () => {
    const stored = {
      gameViews: {
        floatingTexts: false,
        lighting: false,
        spellEffectOpacity: 50,
        rememberWindowPositions: false,
        minimizeButtons: false,
        simpleNavIcons: true,
        frameRateLimit: 20,
        showFrameRate: true,
      },
    };

    expect(sanitizeAppSettings(stored)).toEqual(stored);
  });

  it('gives a wrong field its default and keeps the others', () => {
    const stored = {
      gameViews: {
        floatingTexts: false,
        lighting: false,
        spellEffectOpacity: -5,
        rememberWindowPositions: false,
        minimizeButtons: 'yes',
        simpleNavIcons: true,
        frameRateLimit: 25,
        showFrameRate: true,
      },
    };

    expect(sanitizeAppSettings(stored).gameViews).toEqual({
      floatingTexts: false,
      lighting: false,
      spellEffectOpacity: DEFAULT_APP_SETTINGS.gameViews.spellEffectOpacity,
      rememberWindowPositions: false,
      minimizeButtons: DEFAULT_APP_SETTINGS.gameViews.minimizeButtons,
      simpleNavIcons: true,
      frameRateLimit: DEFAULT_APP_SETTINGS.gameViews.frameRateLimit,
      showFrameRate: true,
    });
  });

  it.each([
    { case: 'nothing stored', stored: undefined },
    { case: 'no game view settings', stored: {} },
    { case: 'game view settings that are not an object', stored: { gameViews: 'off' } },
  ])('gives the defaults for $case', ({ stored }) => {
    expect(sanitizeAppSettings(stored)).toEqual(DEFAULT_APP_SETTINGS);
  });
});
