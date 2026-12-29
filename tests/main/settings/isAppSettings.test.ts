import { isAppSettings } from '@main/settings/isAppSettings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { DEFAULT_TOP_BAR } from '@shared/settings/topBarItems';
import { describe, expect, it } from 'vitest';

const { general, devMode, routeSort, bestiarySort, gameViews, notifications } =
  DEFAULT_APP_SETTINGS;

describe('isAppSettings', () => {
  it('accepts the default settings', () => {
    expect(isAppSettings(DEFAULT_APP_SETTINGS)).toBe(true);
  });

  it('accepts complete, valid settings', () => {
    expect(
      isAppSettings({
        ...DEFAULT_APP_SETTINGS,
        mapZooms: { 'Some Knight': 20 },
        gameViews: {
          ...gameViews,
          spellEffectOpacity: 70,
          huntLootList: false,
          frameRateLimit: 30,
        },
        devMode: { debugLog: true, recordMessages: false },
      }),
    ).toBe(true);
  });

  it.each([
    { case: 'a frame rate not offered', value: { ...gameViews, frameRateLimit: 144 } },
    {
      case: 'a missing field',
      value: { ...gameViews, lighting: undefined },
    },
    { case: 'a field of the wrong type', value: { ...gameViews, lighting: 'off' } },
    {
      case: 'a spell effect opacity over 100',
      value: { ...gameViews, spellEffectOpacity: 101 },
    },
    {
      case: 'a spell effect opacity that is not whole',
      value: { ...gameViews, spellEffectOpacity: 42.5 },
    },
    {
      case: 'a top bar item that is not a boolean',
      value: { ...gameViews, topBar: { ...DEFAULT_TOP_BAR, store: 'yes' } },
    },
    {
      case: 'a loot colour that is not #rrggbb',
      value: {
        ...gameViews,
        lootColors: { isOn: true, rules: [{ id: 'a', color: 'red', min: null, max: null }] },
      },
    },
    { case: 'no game view settings', value: null },
  ])('refuses $case', ({ value }) => {
    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, gameViews: value })).toBe(false);
  });

  it.each([
    { case: 'none', value: undefined },
    { case: 'a wrong close question switch', value: { ...general, askBeforeClosing: 'yes' } },
    { case: 'no low-end device switch', value: { ...general, lowEndDeviceMode: undefined } },
  ])('refuses general settings: $case', ({ value }) => {
    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, general: value })).toBe(false);
  });

  it.each([
    { case: 'no notification settings', value: undefined },
    { case: 'a master volume over 100', value: { ...notifications, masterVolume: 101 } },
    {
      case: 'a sound file outside the app’s names',
      value: {
        ...notifications,
        events: {
          ...notifications.events,
          died: {
            ...notifications.events.died,
            sound: { kind: 'custom', file: '../../etc/passwd', name: 'x' },
          },
        },
      },
    },
  ])('refuses $case', ({ value }) => {
    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, notifications: value })).toBe(false);
  });

  it.each([
    { case: 'no debug log switch', value: { ...devMode, debugLog: undefined } },
    { case: 'no message recording switch', value: { ...devMode, recordMessages: undefined } },
  ])('refuses a Dev mode with $case', ({ value }) => {
    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, devMode: value })).toBe(false);
  });

  it.each([undefined, null, { Aldric: '20' }, { Aldric: 0 }])('refuses map zooms %j', (value) => {
    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, mapZooms: value })).toBe(false);
  });

  it.each([undefined, { ...routeSort, sortBy: 'weight' }])('refuses route sort %j', (value) => {
    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, routeSort: value })).toBe(false);
  });

  it.each([
    undefined,
    { ...bestiarySort, sortBy: 'level' },
    { ...bestiarySort, isGroupedByTier: 'yes' },
  ])('refuses bestiary sort %j', (value) => {
    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, bestiarySort: value })).toBe(false);
  });

  it('refuses settings without the keyboard shortcuts', () => {
    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, keyboard: undefined })).toBe(false);
  });

  it.each([
    'floatingTexts',
    'rememberWindowPositions',
    'minimizeButtons',
    'resizableMarket',
    'friendInviteButton',
    'huntReportColumns',
    'huntLootList',
    'simpleNavIcons',
    'showFrameRate',
  ])('refuses a %s switch that is not a boolean', (name) => {
    const changed = { ...gameViews, [name]: 'yes' };

    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, gameViews: changed })).toBe(false);
  });
});

describe('isAppSettings: what the map shows', () => {
  it.each([undefined, {}, { skillDock: 'no' }])('refuses %j', (mapOverlays) => {
    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, mapOverlays })).toBe(false);
  });
});
