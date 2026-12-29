import { sanitizeAppSettings } from '@main/settings/sanitizeAppSettings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { DEFAULT_KEY_BINDINGS } from '@shared/settings/keyboardBindings';
import { DEFAULT_LOOT_COLORS } from '@shared/settings/lootColors';
import { DEFAULT_NOTIFICATIONS } from '@shared/settings/notificationSettings';
import { DEFAULT_TOP_BAR } from '@shared/settings/topBarItems';
import { describe, expect, it } from 'vitest';

describe('sanitizeAppSettings', () => {
  it('keeps valid stored settings', () => {
    const stored = {
      general: { askBeforeClosing: false, lowEndDeviceMode: false },
      mapOverlays: { skillDock: false, dispatchLoot: false },
      mapZooms: { 'Some Knight': 20 },
      routeSort: { sortBy: 'name', direction: 'descending', isRouteOnTop: false },
      gameViews: {
        floatingTexts: false,
        lighting: false,
        spellEffectOpacity: 50,
        rememberWindowPositions: false,
        minimizeButtons: false,
        resizableMarket: false,
        friendInviteButton: false,
        huntReportColumns: false,
        huntLootList: false,
        simpleNavIcons: true,
        frameRateLimit: 20,
        showFrameRate: true,
        topBar: { ...DEFAULT_TOP_BAR, logo: true, store: false },
        lootColors: {
          isOn: false,
          rules: [{ id: 'cheap', color: '#112233', min: null, max: 500 }],
        },
      },
      notifications: {
        masterVolume: 40,
        inApp: { levelUp: false, skillUp: true },
        events: {
          ...DEFAULT_NOTIFICATIONS.events,
          died: {
            isOn: false,
            volume: 55,
            sound: { kind: 'custom', file: 'died-1765601234567.ogg', name: 'my alarm.ogg' },
          },
        },
      },
      devMode: { debugLog: true, recordMessages: true },
      keyboard: { ...DEFAULT_KEY_BINDINGS, reload: null },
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
        resizableMarket: null,
        friendInviteButton: 'no',
        huntReportColumns: 'no',
        huntLootList: 1,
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
      resizableMarket: DEFAULT_APP_SETTINGS.gameViews.resizableMarket,
      friendInviteButton: DEFAULT_APP_SETTINGS.gameViews.friendInviteButton,
      huntReportColumns: DEFAULT_APP_SETTINGS.gameViews.huntReportColumns,
      huntLootList: DEFAULT_APP_SETTINGS.gameViews.huntLootList,
      simpleNavIcons: true,
      frameRateLimit: DEFAULT_APP_SETTINGS.gameViews.frameRateLimit,
      showFrameRate: true,
      topBar: DEFAULT_TOP_BAR,
      lootColors: DEFAULT_LOOT_COLORS,
    });
  });

  it.each([
    { case: 'nothing stored', stored: undefined },
    { case: 'no game view settings', stored: {} },
    { case: 'game view settings that are not an object', stored: { gameViews: 'off' } },
  ])('gives the defaults for $case', ({ stored }) => {
    expect(sanitizeAppSettings(stored)).toEqual(DEFAULT_APP_SETTINGS);
  });

  it('asks before closing unless the file says not to', () => {
    expect(sanitizeAppSettings({}).general.askBeforeClosing).toBe(true);
    expect(
      sanitizeAppSettings({ general: { askBeforeClosing: false } }).general.askBeforeClosing,
    ).toBe(false);
  });

  it('keeps low-end device mode on unless the file says not to', () => {
    expect(sanitizeAppSettings({}).general.lowEndDeviceMode).toBe(true);
    expect(sanitizeAppSettings({ general: { lowEndDeviceMode: 'no' } }).general).toEqual({
      askBeforeClosing: true,
      lowEndDeviceMode: true,
    });
    expect(
      sanitizeAppSettings({ general: { lowEndDeviceMode: false } }).general.lowEndDeviceMode,
    ).toBe(false);
  });
});

describe('sanitizeAppSettings: what the map shows', () => {
  it.each([undefined, {}, { skillDock: 'no' }])('shows everything for %j', (mapOverlays) => {
    expect(sanitizeAppSettings({ mapOverlays }).mapOverlays).toEqual({
      skillDock: true,
      dispatchLoot: true,
    });
  });

  it('shows "Dispatch loot" for a setting stored before it existed', () => {
    const { mapOverlays } = sanitizeAppSettings({ mapOverlays: { skillDock: false } });

    expect(mapOverlays).toEqual({ skillDock: false, dispatchLoot: true });
  });
});

describe('sanitizeAppSettings: how the route table is sorted', () => {
  it.each([undefined, {}, { sortBy: 'toString', direction: 'up', isRouteOnTop: 'no' }])(
    'keeps the default order for %j',
    (routeSort) => {
      expect(sanitizeAppSettings({ routeSort }).routeSort).toEqual({
        sortBy: 'default',
        direction: 'ascending',
        isRouteOnTop: true,
      });
    },
  );
});

describe('sanitizeAppSettings: the map zooms', () => {
  it('starts with none when they are missing', () => {
    expect(sanitizeAppSettings({}).mapZooms).toEqual({});
  });

  it('drops the entries that are not a tile size', () => {
    const { mapZooms } = sanitizeAppSettings({ mapZooms: { kept: 20, text: '20', zero: 0 } });

    expect(mapZooms).toEqual({ kept: 20 });
  });
});
