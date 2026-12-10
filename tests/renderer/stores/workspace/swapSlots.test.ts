import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

function tileOrder(workspace: ReturnType<typeof createTestWorkspace>): string[] {
  return workspace.slots.map((slot) => slot.id);
}

describe('swapSlots', () => {
  it('swaps the two tiles', () => {
    const workspace = createTestWorkspace('grid');
    workspace.swapSlots('slot-1', 'slot-3');
    expect(tileOrder(workspace)).toEqual(['slot-3', 'slot-2', 'slot-1', 'slot-4']);
  });

  it('swaps the panes showing them, so the panes keep the tile order', () => {
    const workspace = createTestWorkspace('grid');
    workspace.swapSlots('slot-1', 'slot-4');
    expect(workspace.paneSlotIds).toEqual(['slot-4', 'slot-2', 'slot-3', 'slot-1']);
  });

  it('keeps the focus on the same pane', () => {
    const workspace = createTestWorkspace('grid');
    workspace.swapSlots('slot-1', 'slot-4');
    expect(workspace.focusedSlotId).toBe('slot-4');
  });

  describe('when only one of them is on screen', () => {
    it('shows the other one in that pane', () => {
      const workspace = createTestWorkspace('single');
      workspace.swapSlots('slot-1', 'slot-2');

      expect(workspace.paneSlotIds).toEqual(['slot-2']);
      expect(workspace.focusedSlotId).toBe('slot-2');
    });
  });

  describe('when neither is on screen', () => {
    it('swaps the tiles and leaves the panes alone', () => {
      const workspace = createTestWorkspace('single');
      workspace.swapSlots('slot-3', 'slot-4');

      expect(tileOrder(workspace)).toEqual(['slot-1', 'slot-2', 'slot-4', 'slot-3']);
      expect(workspace.paneSlotIds).toEqual(['slot-1']);
    });
  });
});

describe('swapPanes', () => {
  it('swaps the tiles as well, like a tile drag', () => {
    const workspace = createTestWorkspace('columns');
    workspace.swapPanes('slot-1', 'slot-2');

    expect(tileOrder(workspace)).toEqual(['slot-2', 'slot-1', 'slot-3', 'slot-4']);
    expect(workspace.paneSlotIds).toEqual(['slot-2', 'slot-1']);
  });
});
