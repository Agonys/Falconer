import { isLayoutId } from '@shared/workspace/layoutIds';
import { isTileOrder } from '@shared/workspace/tileOrder';
import {
  DEFAULT_WORKSPACE_PREFERENCES,
  type WorkspacePreferences,
} from '@shared/workspace/WorkspacePreferences';

/** Valid preferences from anything: each field that is missing or wrong gets its default. */
export function sanitizeWorkspacePreferences(stored: unknown): WorkspacePreferences {
  const { layoutId, isRailCollapsed, tileOrder } = Object(stored) as Record<string, unknown>;

  return {
    layoutId: isLayoutId(layoutId) ? layoutId : DEFAULT_WORKSPACE_PREFERENCES.layoutId,
    isRailCollapsed:
      typeof isRailCollapsed === 'boolean'
        ? isRailCollapsed
        : DEFAULT_WORKSPACE_PREFERENCES.isRailCollapsed,
    tileOrder: isTileOrder(tileOrder)
      ? [...tileOrder]
      : [...DEFAULT_WORKSPACE_PREFERENCES.tileOrder],
  };
}
