import { isLayoutId } from '@shared/workspace/layoutIds';
import type { WorkspacePreferences } from '@shared/workspace/WorkspacePreferences';

/** Strict: what the window sends to be saved must already be complete and valid. */
export function isWorkspacePreferences(value: unknown): value is WorkspacePreferences {
  const { layoutId, isRailCollapsed } = Object(value) as Record<string, unknown>;

  return (
    typeof value === 'object' &&
    value !== null &&
    isLayoutId(layoutId) &&
    typeof isRailCollapsed === 'boolean'
  );
}
