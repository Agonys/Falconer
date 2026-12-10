import type { LayoutId } from './layoutIds';

/** What the window remembers between starts: workspace.json in the data folder. */
export interface WorkspacePreferences {
  layoutId: LayoutId;
  isRailCollapsed: boolean;
}

/** A first start, or a file that can't be read. */
export const DEFAULT_WORKSPACE_PREFERENCES: WorkspacePreferences = {
  layoutId: 'single',
  isRailCollapsed: false,
};
