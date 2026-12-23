import { toLootRarity } from '@core/messages/toLootRarity';
import { isCharacterLayouts } from '@shared/workspace/CharacterLayouts';
import { isStringList } from '@shared/workspace/isStringList';
import { isLayoutId } from '@shared/workspace/layoutIds';
import { isTrackedMonsters } from '@shared/workspace/TrackedMonsters';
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
  const { staticLayoutCharacterIds } = fields;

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
    isEquipmentSideBySide: isEquipmentSideBySide === true,
    staticLayoutCharacterIds: isStringList(staticLayoutCharacterIds)
      ? [...staticLayoutCharacterIds]
      : [],
    trackedMonsters: isTrackedMonsters(trackedMonsters) ? trackedMonsters : {},
    notableRarity: toLootRarity(notableRarity) ?? DEFAULT_WORKSPACE_PREFERENCES.notableRarity,
  };
}
