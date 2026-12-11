import { isAppSettings } from '@main/settings/isAppSettings';
import { describe, expect, it } from 'vitest';

const VALID_GAME_VIEWS = {
  floatingTexts: true,
  lighting: true,
  spellEffectOpacity: 70,
  frameRateLimit: 30,
  showFrameRate: false,
};

describe('isAppSettings', () => {
  it('accepts complete, valid settings', () => {
    expect(isAppSettings({ gameViews: VALID_GAME_VIEWS })).toBe(true);
  });

  it.each([
    { case: 'a frame rate not offered', gameViews: { ...VALID_GAME_VIEWS, frameRateLimit: 144 } },
    {
      case: 'a missing field',
      gameViews: { floatingTexts: true, lighting: true, spellEffectOpacity: 0, frameRateLimit: 0 },
    },
    { case: 'a field of the wrong type', gameViews: { ...VALID_GAME_VIEWS, lighting: 'off' } },
    { case: 'no game view settings', gameViews: null },
  ])('refuses $case', ({ gameViews }) => {
    expect(isAppSettings({ gameViews })).toBe(false);
  });
});
