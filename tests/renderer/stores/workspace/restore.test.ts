import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

describe('restore', () => {
  it('opens the remembered layout with its panes filled in tile order', () => {
    const workspace = createTestWorkspace('single');
    workspace.restore({ layoutId: 'grid', isRailCollapsed: false });
    expect(workspace.paneSlotIds).toEqual(['slot-1', 'slot-2', 'slot-3', 'slot-4']);
  });

  it('gives back the same preferences it was restored from', () => {
    const preferences = { layoutId: 'columns', isRailCollapsed: true } as const;
    const workspace = createTestWorkspace('single');
    workspace.restore(preferences);
    expect(workspace.preferences).toEqual(preferences);
  });
});
