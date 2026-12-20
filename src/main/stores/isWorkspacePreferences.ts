import { isCharacterLayouts } from '@shared/workspace/CharacterLayouts';
import { isLayoutId } from '@shared/workspace/layoutIds';
import { isTileOrder } from '@shared/workspace/tileOrder';
import type { WorkspacePreferences } from '@shared/workspace/WorkspacePreferences';

/** Strict: what the window sends to be saved must already be complete and valid. */
export function isWorkspacePreferences(value: unknown): value is WorkspacePreferences {
  const fields = Object(value) as Record<string, unknown>;
  const { layoutId, isRailCollapsed, tileOrder, characterLayouts, isEquipmentSideBySide } = fields;

  return (
    typeof value === 'object' &&
    value !== null &&
    isLayoutId(layoutId) &&
    typeof isRailCollapsed === 'boolean' &&
    isTileOrder(tileOrder) &&
    isCharacterLayouts(characterLayouts) &&
    typeof isEquipmentSideBySide === 'boolean'
  );
}
