import { toLootRarity } from '@core/messages/toLootRarity';
import { isCharacterLayouts, isOwnCharacterLayouts } from '@shared/workspace/CharacterLayouts';
import { isStringList } from '@shared/workspace/isStringList';
import { isLayoutId } from '@shared/workspace/layoutIds';
import { isMarketFavorites } from '@shared/workspace/MarketFavorites';
import { isMarketSpots } from '@shared/workspace/MarketSpots';
import { isTrackedMonsters } from '@shared/workspace/TrackedMonsters';
import { isTileOrder } from '@shared/workspace/tileOrder';
import type { WorkspacePreferences } from '@shared/workspace/WorkspacePreferences';

/** Strict: what the window sends to be saved must already be complete and valid. */
export function isWorkspacePreferences(value: unknown): value is WorkspacePreferences {
  const fields = Object(value) as Record<string, unknown>;
  const { layoutId, isRailCollapsed, tileOrder, characterLayouts } = fields;
  const { isEquipmentSideBySide, trackedMonsters, notableRarity } = fields;
  const { isCharacterLayoutLocked, isCharacterLayoutSynced, ownCharacterLayouts } = fields;
  const { staticLayoutCharacterIds, marketSpots, marketFavorites } = fields;

  return (
    typeof value === 'object' &&
    value !== null &&
    isLayoutId(layoutId) &&
    typeof isRailCollapsed === 'boolean' &&
    isTileOrder(tileOrder) &&
    isCharacterLayouts(characterLayouts) &&
    isOwnCharacterLayouts(ownCharacterLayouts) &&
    typeof isCharacterLayoutSynced === 'boolean' &&
    typeof isEquipmentSideBySide === 'boolean' &&
    typeof isCharacterLayoutLocked === 'boolean' &&
    isStringList(staticLayoutCharacterIds) &&
    isTrackedMonsters(trackedMonsters) &&
    toLootRarity(notableRarity) !== null &&
    isMarketSpots(marketSpots) &&
    isMarketFavorites(marketFavorites)
  );
}
