import type { LayoutId } from './layoutIds';
import { SLOT_IDS } from './tileOrder';

/** What the window remembers between starts: workspace.json in the data folder. */
export interface WorkspacePreferences {
  layoutId: LayoutId;
  isRailCollapsed: boolean;
  /** The slot ids in tile order, as the player last dragged them. */
  tileOrder: string[];
}

/** A first start, or a file that can't be read. */
export const DEFAULT_WORKSPACE_PREFERENCES: WorkspacePreferences = {
  layoutId: 'single',
  isRailCollapsed: false,
  tileOrder: [...SLOT_IDS],
};
