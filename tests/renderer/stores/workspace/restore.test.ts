import {
  DEFAULT_WORKSPACE_PREFERENCES,
  type WorkspacePreferences,
} from '@shared/workspace/WorkspacePreferences';
import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

const TILE_ORDER = ['slot-1', 'slot-2', 'slot-3', 'slot-4'];

describe('restore', () => {
  it('opens the remembered layout with its panes filled in tile order', () => {
    const workspace = createTestWorkspace('single');
    workspace.restore({
      ...DEFAULT_WORKSPACE_PREFERENCES,
      layoutId: 'grid',
      tileOrder: TILE_ORDER,
    });
    expect(workspace.paneSlotIds).toEqual(['slot-1', 'slot-2', 'slot-3', 'slot-4']);
  });

  it('gives back the same preferences it was restored from', () => {
    const preferences: WorkspacePreferences = {
      ...DEFAULT_WORKSPACE_PREFERENCES,
      layoutId: 'columns',
      isRailCollapsed: true,
      tileOrder: ['slot-3', 'slot-1', 'slot-4', 'slot-2'],
    };
    const workspace = createTestWorkspace('single');
    workspace.restore(structuredClone(preferences));
    expect(workspace.preferences).toEqual(preferences);
  });

  it('puts the tiles back in the remembered order, the panes following it', () => {
    const workspace = createTestWorkspace('single');
    workspace.restore({
      ...DEFAULT_WORKSPACE_PREFERENCES,
      layoutId: 'grid',
      tileOrder: ['slot-4', 'slot-2', 'slot-1', 'slot-3'],
    });
    expect(workspace.slots.map((slot) => slot.id)).toEqual([
      'slot-4',
      'slot-2',
      'slot-1',
      'slot-3',
    ]);
    expect(workspace.paneSlotIds).toEqual(['slot-4', 'slot-2', 'slot-1', 'slot-3']);
  });

  it('focuses the first remembered tile', () => {
    const workspace = createTestWorkspace('single');
    workspace.restore({
      ...DEFAULT_WORKSPACE_PREFERENCES,
      layoutId: 'columns',
      tileOrder: ['slot-3', 'slot-1', 'slot-4', 'slot-2'],
    });
    expect(workspace.focusedSlotId).toBe('slot-3');
    expect(workspace.paneSlotIds).toEqual(['slot-3', 'slot-1']);
  });

  it('remembers a tile drag', () => {
    const workspace = createTestWorkspace('grid');
    workspace.swapSlots('slot-1', 'slot-2');
    expect(workspace.preferences.tileOrder).toEqual(['slot-2', 'slot-1', 'slot-3', 'slot-4']);
  });
});
