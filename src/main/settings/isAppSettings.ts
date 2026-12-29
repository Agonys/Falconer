import {
  type AppSettings,
  isFrameRateLimit,
  isSpellEffectOpacity,
} from '@shared/settings/AppSettings';
import { isBestiarySortSettings } from '@shared/settings/bestiarySort';
import { isKeyboardBindings } from '@shared/settings/keyboardBindings';
import { isLootColorSettings } from '@shared/settings/lootColors';
import { isMapOverlaySettings } from '@shared/settings/mapOverlays';
import { isMapZooms } from '@shared/settings/mapZooms';
import { isNotificationSettings } from '@shared/settings/notificationSettings';
import { isRouteSortSettings } from '@shared/settings/routeSort';
import { isTopBarSettings } from '@shared/settings/topBarItems';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Strict: what the Settings window sends to be saved must already be complete and valid. */
export function isAppSettings(value: unknown): value is AppSettings {
  if (!isRecord(value) || !isRecord(value.general) || !isRecord(value.gameViews)) return false;
  if (typeof value.general.askBeforeClosing !== 'boolean') return false;
  if (typeof value.general.lowEndDeviceMode !== 'boolean') return false;
  if (!isMapOverlaySettings(value.mapOverlays)) return false;
  if (!isMapZooms(value.mapZooms)) return false;
  if (!isRouteSortSettings(value.routeSort)) return false;
  if (!isBestiarySortSettings(value.bestiarySort)) return false;
  if (!isNotificationSettings(value.notifications)) return false;
  if (!isKeyboardBindings(value.keyboard)) return false;
  if (!isRecord(value.devMode) || typeof value.devMode.debugLog !== 'boolean') return false;
  if (typeof value.devMode.recordMessages !== 'boolean') return false;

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
  } = value.gameViews;

  return (
    typeof floatingTexts === 'boolean' &&
    typeof lighting === 'boolean' &&
    isSpellEffectOpacity(spellEffectOpacity) &&
    typeof rememberWindowPositions === 'boolean' &&
    typeof minimizeButtons === 'boolean' &&
    typeof resizableMarket === 'boolean' &&
    typeof friendInviteButton === 'boolean' &&
    typeof huntReportColumns === 'boolean' &&
    typeof huntLootList === 'boolean' &&
    typeof simpleNavIcons === 'boolean' &&
    isFrameRateLimit(frameRateLimit) &&
    typeof showFrameRate === 'boolean' &&
    isTopBarSettings(topBar) &&
    isLootColorSettings(lootColors)
  );
}
