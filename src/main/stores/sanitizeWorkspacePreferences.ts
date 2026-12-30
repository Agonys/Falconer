import { toLootRarity } from '@core/messages/toLootRarity';
import {
  isCharacterLayouts,
  sanitizeOwnCharacterLayouts,
} from '@shared/workspace/CharacterLayouts';
import { isStringList } from '@shared/workspace/isStringList';
import { isLayoutId } from '@shared/workspace/layoutIds';
import { sanitizeMarketFavorites } from '@shared/workspace/MarketFavorites';
import { sanitizeMarketSpots } from '@shared/workspace/MarketSpots';
import { sanitizeTrackedMonsters } from '@shared/workspace/TrackedMonsters';
import { isTileOrder } from '@shared/workspace/tileOrder';
import {
  DEFAULT_WORKSPACE_PREFERENCES,
  type WorkspacePreferences,
} from '@shared/workspace/WorkspacePreferences';

/** Valid preferences from anything: each field that is missing or wrong gets its default. */
export function sanitizeWorkspacePreferences(stored: unknown): WorkspacePreferences {
  const fields = Object(stored) as Record<string, unknown>;
  const { layoutId, isRailCollapsed, tileOrder, characterLayouts } = fields;
  const { isEquipmentSideBySide, trackedMonsters, notableRarity } = fields;
  const { isCharacterLayoutLocked, isCharacterLayoutSynced, ownCharacterLayouts } = fields;
  const { staticLayoutCharacterIds, marketSpots, marketFavorites } = fields;

  return {
    layoutId: isLayoutId(layoutId) ? layoutId : DEFAULT_WORKSPACE_PREFERENCES.layoutId,
    isRailCollapsed:
      typeof isRailCollapsed === 'boolean'
        ? isRailCollapsed
        : DEFAULT_WORKSPACE_PREFERENCES.isRailCollapsed,
    tileOrder: isTileOrder(tileOrder)
      ? [...tileOrder]
      : [...DEFAULT_WORKSPACE_PREFERENCES.tileOrder],
    characterLayouts: isCharacterLayouts(characterLayouts) ? characterLayouts : {},
    ownCharacterLayouts: sanitizeOwnCharacterLayouts(ownCharacterLayouts),
    isCharacterLayoutSynced: isCharacterLayoutSynced === true,
    isEquipmentSideBySide: isEquipmentSideBySide === true,
    isCharacterLayoutLocked: isCharacterLayoutLocked === true,
    staticLayoutCharacterIds: isStringList(staticLayoutCharacterIds)
      ? [...staticLayoutCharacterIds]
      : [],
    trackedMonsters: sanitizeTrackedMonsters(trackedMonsters),
    notableRarity: toLootRarity(notableRarity) ?? DEFAULT_WORKSPACE_PREFERENCES.notableRarity,
    marketSpots: sanitizeMarketSpots(marketSpots),
    marketFavorites: sanitizeMarketFavorites(marketFavorites),
  };
}
