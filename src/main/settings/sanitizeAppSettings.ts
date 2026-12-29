import {
  type AppSettings,
  DEFAULT_APP_SETTINGS,
  type DevModeSettings,
  type GameViewSettings,
  type GeneralSettings,
  isFrameRateLimit,
  isSpellEffectOpacity,
} from '@shared/settings/AppSettings';
import { sanitizeBestiarySortSettings } from '@shared/settings/bestiarySort';
import { sanitizeKeyboardBindings } from '@shared/settings/keyboardBindings';
import { sanitizeLootColorSettings } from '@shared/settings/lootColors';
import { sanitizeMapOverlaySettings } from '@shared/settings/mapOverlays';
import { sanitizeMapZooms } from '@shared/settings/mapZooms';
import { sanitizeNotificationSettings } from '@shared/settings/notificationSettings';
import { sanitizeRouteSortSettings } from '@shared/settings/routeSort';
import { sanitizeTopBarSettings } from '@shared/settings/topBarItems';

function sanitizeGameViewSettings(stored: unknown): GameViewSettings {
  const {
    floatingTexts,
    lighting,
    spellEffectOpacity,
    rememberWindowPositions,
    minimizeButtons,
    resizableMarket,
    friendInviteButton,
    huntReportColumns,
    huntLootList,
    simpleNavIcons,
    frameRateLimit,
    showFrameRate,
    topBar,
    lootColors,
  } = Object(stored) as Record<string, unknown>;
  const defaults = DEFAULT_APP_SETTINGS.gameViews;

  return {
    floatingTexts: typeof floatingTexts === 'boolean' ? floatingTexts : defaults.floatingTexts,
    lighting: typeof lighting === 'boolean' ? lighting : defaults.lighting,
    spellEffectOpacity: isSpellEffectOpacity(spellEffectOpacity)
      ? spellEffectOpacity
      : defaults.spellEffectOpacity,
    rememberWindowPositions:
      typeof rememberWindowPositions === 'boolean'
        ? rememberWindowPositions
        : defaults.rememberWindowPositions,
    minimizeButtons:
      typeof minimizeButtons === 'boolean' ? minimizeButtons : defaults.minimizeButtons,
    resizableMarket:
      typeof resizableMarket === 'boolean' ? resizableMarket : defaults.resizableMarket,
    friendInviteButton:
      typeof friendInviteButton === 'boolean' ? friendInviteButton : defaults.friendInviteButton,
    huntReportColumns:
      typeof huntReportColumns === 'boolean' ? huntReportColumns : defaults.huntReportColumns,
    huntLootList: typeof huntLootList === 'boolean' ? huntLootList : defaults.huntLootList,
    simpleNavIcons: typeof simpleNavIcons === 'boolean' ? simpleNavIcons : defaults.simpleNavIcons,
    frameRateLimit: isFrameRateLimit(frameRateLimit) ? frameRateLimit : defaults.frameRateLimit,
    showFrameRate: typeof showFrameRate === 'boolean' ? showFrameRate : defaults.showFrameRate,
    topBar: sanitizeTopBarSettings(topBar),
    lootColors: sanitizeLootColorSettings(lootColors),
  };
}

function sanitizeGeneralSettings(stored: unknown): GeneralSettings {
  const { askBeforeClosing, lowEndDeviceMode } = Object(stored) as Record<string, unknown>;
  const defaults = DEFAULT_APP_SETTINGS.general;

  return {
    askBeforeClosing:
      typeof askBeforeClosing === 'boolean' ? askBeforeClosing : defaults.askBeforeClosing,
    lowEndDeviceMode:
      typeof lowEndDeviceMode === 'boolean' ? lowEndDeviceMode : defaults.lowEndDeviceMode,
  };
}

function sanitizeDevModeSettings(stored: unknown): DevModeSettings {
  const { debugLog, recordMessages } = Object(stored) as Record<string, unknown>;
  const defaults = DEFAULT_APP_SETTINGS.devMode;

  return {
    debugLog: typeof debugLog === 'boolean' ? debugLog : defaults.debugLog,
    recordMessages: typeof recordMessages === 'boolean' ? recordMessages : defaults.recordMessages,
  };
}

/** Valid settings from anything: each field that is missing or wrong gets its default. */
export function sanitizeAppSettings(stored: unknown): AppSettings {
  const {
    general,
    mapOverlays,
    mapZooms,
    routeSort,
    bestiarySort,
    gameViews,
    notifications,
    devMode,
    keyboard,
  } = Object(stored) as Record<string, unknown>;

  return {
    general: sanitizeGeneralSettings(general),
    mapOverlays: sanitizeMapOverlaySettings(mapOverlays),
    mapZooms: sanitizeMapZooms(mapZooms),
    routeSort: sanitizeRouteSortSettings(routeSort),
    bestiarySort: sanitizeBestiarySortSettings(bestiarySort),
    gameViews: sanitizeGameViewSettings(gameViews),
    notifications: sanitizeNotificationSettings(notifications),
    devMode: sanitizeDevModeSettings(devMode),
    keyboard: sanitizeKeyboardBindings(keyboard),
  };
}
