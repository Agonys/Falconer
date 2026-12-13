import { isAppSettings } from '@main/settings/isAppSettings';
import { DEFAULT_LOOT_COLORS } from '@shared/settings/lootColors';
import { DEFAULT_TOP_BAR } from '@shared/settings/topBarItems';
import { describe, expect, it } from 'vitest';

const VALID_GAME_VIEWS = {
  floatingTexts: true,
  lighting: true,
  spellEffectOpacity: 70,
  rememberWindowPositions: true,
  minimizeButtons: true,
  simpleNavIcons: false,
  frameRateLimit: 30,
  showFrameRate: false,
  topBar: DEFAULT_TOP_BAR,
  lootColors: DEFAULT_LOOT_COLORS,
};

const GENERAL = { askBeforeClosing: true };

describe('isAppSettings', () => {
  it('accepts complete, valid settings', () => {
    expect(isAppSettings({ general: GENERAL, gameViews: VALID_GAME_VIEWS })).toBe(true);
  });

  it.each([
    { case: 'a frame rate not offered', gameViews: { ...VALID_GAME_VIEWS, frameRateLimit: 144 } },
    {
      case: 'a missing field',
      gameViews: { floatingTexts: true, lighting: true, spellEffectOpacity: 0, frameRateLimit: 0 },
    },
    { case: 'a field of the wrong type', gameViews: { ...VALID_GAME_VIEWS, lighting: 'off' } },
    {
      case: 'a spell effect opacity over 100',
      gameViews: { ...VALID_GAME_VIEWS, spellEffectOpacity: 101 },
    },
    {
      case: 'a spell effect opacity that is not whole',
      gameViews: { ...VALID_GAME_VIEWS, spellEffectOpacity: 42.5 },
    },
    {
      case: 'a top bar item that is not a boolean',
      gameViews: { ...VALID_GAME_VIEWS, topBar: { ...DEFAULT_TOP_BAR, store: 'yes' } },
    },
    {
      case: 'a loot colour that is not #rrggbb',
      gameViews: {
        ...VALID_GAME_VIEWS,
        lootColors: { isOn: true, rules: [{ id: 'a', color: 'red', min: null, max: null }] },
      },
    },
    { case: 'no game view settings', gameViews: null },
  ])('refuses $case', ({ gameViews }) => {
    expect(isAppSettings({ general: GENERAL, gameViews })).toBe(false);
  });

  it('refuses general settings that are missing or wrong', () => {
    expect(isAppSettings({ gameViews: VALID_GAME_VIEWS })).toBe(false);
    expect(
      isAppSettings({ general: { askBeforeClosing: 'yes' }, gameViews: VALID_GAME_VIEWS }),
    ).toBe(false);
  });
});
