import { isAppSettings } from '@main/settings/isAppSettings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { DEFAULT_KEY_BINDINGS } from '@shared/settings/keyboardBindings';
import { DEFAULT_LOOT_COLORS } from '@shared/settings/lootColors';
import { DEFAULT_NOTIFICATIONS } from '@shared/settings/notificationSettings';
import { DEFAULT_TOP_BAR } from '@shared/settings/topBarItems';
import { describe, expect, it } from 'vitest';

const VALID_GAME_VIEWS = {
  floatingTexts: true,
  lighting: true,
  spellEffectOpacity: 70,
  rememberWindowPositions: true,
  minimizeButtons: true,
  resizableMarket: true,
  friendInviteButton: true,
  huntReportColumns: true,
  huntLootList: false,
  simpleNavIcons: false,
  frameRateLimit: 30,
  showFrameRate: false,
  topBar: DEFAULT_TOP_BAR,
  lootColors: DEFAULT_LOOT_COLORS,
};

const GENERAL = { askBeforeClosing: true, lowEndDeviceMode: true };
const NOTIFICATIONS = DEFAULT_NOTIFICATIONS;
const DEV_MODE = { debugLog: true, recordMessages: false };

describe('isAppSettings', () => {
  it('accepts complete, valid settings', () => {
    expect(
      isAppSettings({
        general: GENERAL,
        mapOverlays: { skillDock: true, dispatchLoot: true },
        routeSort: { sortBy: 'default', direction: 'ascending', isRouteOnTop: true },
        gameViews: VALID_GAME_VIEWS,
        notifications: NOTIFICATIONS,
        devMode: DEV_MODE,
        keyboard: DEFAULT_KEY_BINDINGS,
      }),
    ).toBe(true);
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
    expect(
      isAppSettings({
        general: GENERAL,
        mapOverlays: { skillDock: true, dispatchLoot: true },
        routeSort: { sortBy: 'default', direction: 'ascending', isRouteOnTop: true },
        gameViews,
        notifications: NOTIFICATIONS,
        devMode: DEV_MODE,
        keyboard: DEFAULT_KEY_BINDINGS,
      }),
    ).toBe(false);
  });

  it('refuses general settings that are missing or wrong', () => {
    expect(
      isAppSettings({
        gameViews: VALID_GAME_VIEWS,
        notifications: NOTIFICATIONS,
        devMode: DEV_MODE,
        keyboard: DEFAULT_KEY_BINDINGS,
      }),
    ).toBe(false);
    expect(
      isAppSettings({
        general: { askBeforeClosing: 'yes' },
        mapOverlays: { skillDock: true, dispatchLoot: true },
        routeSort: { sortBy: 'default', direction: 'ascending', isRouteOnTop: true },
        gameViews: VALID_GAME_VIEWS,
        notifications: NOTIFICATIONS,
        devMode: DEV_MODE,
        keyboard: DEFAULT_KEY_BINDINGS,
      }),
    ).toBe(false);
    expect(
      isAppSettings({
        general: { askBeforeClosing: true },
        mapOverlays: { skillDock: true, dispatchLoot: true },
        routeSort: { sortBy: 'default', direction: 'ascending', isRouteOnTop: true },
        gameViews: VALID_GAME_VIEWS,
        notifications: NOTIFICATIONS,
        devMode: DEV_MODE,
        keyboard: DEFAULT_KEY_BINDINGS,
      }),
    ).toBe(false);
  });

  it.each([
    { case: 'no notification settings', notifications: undefined },
    { case: 'a master volume over 100', notifications: { ...NOTIFICATIONS, masterVolume: 101 } },
    {
      case: 'a sound file outside the app’s names',
      notifications: {
        ...NOTIFICATIONS,
        events: {
          ...NOTIFICATIONS.events,
          died: {
            ...NOTIFICATIONS.events.died,
            sound: { kind: 'custom', file: '../../etc/passwd', name: 'x' },
          },
        },
      },
    },
  ])('refuses $case', ({ notifications }) => {
    expect(
      isAppSettings({
        general: GENERAL,
        mapOverlays: { skillDock: true, dispatchLoot: true },
        routeSort: { sortBy: 'default', direction: 'ascending', isRouteOnTop: true },
        gameViews: VALID_GAME_VIEWS,
        notifications,
        devMode: DEV_MODE,
        keyboard: DEFAULT_KEY_BINDINGS,
      }),
    ).toBe(false);
  });

  it('refuses a Dev mode without its debug log switch', () => {
    expect(
      isAppSettings({
        general: GENERAL,
        mapOverlays: { skillDock: true, dispatchLoot: true },
        routeSort: { sortBy: 'default', direction: 'ascending', isRouteOnTop: true },
        gameViews: VALID_GAME_VIEWS,
        notifications: NOTIFICATIONS,
        keyboard: DEFAULT_KEY_BINDINGS,
        devMode: {},
      }),
    ).toBe(false);
  });
});

describe('isAppSettings: what the map shows', () => {
  it.each([undefined, {}, { skillDock: 'no' }])('refuses %j', (mapOverlays) => {
    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, mapOverlays })).toBe(false);
  });
});
