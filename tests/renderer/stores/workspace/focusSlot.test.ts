import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

describe('focusSlot', () => {
  describe('a slot on screen', () => {
    it('moves the focus without changing the panes', () => {
      const workspace = createTestWorkspace('grid');
      workspace.focusSlot('slot-3');

      expect(workspace.focusedSlotId).toBe('slot-3');
      expect(workspace.paneSlotIds).toEqual(['slot-1', 'slot-2', 'slot-3', 'slot-4']);
    });
  });

  describe('a slot off screen', () => {
    it('replaces the focused slot in one pane', () => {
      const workspace = createTestWorkspace('single');
      workspace.focusSlot('slot-3');

      expect(workspace.paneSlotIds).toEqual(['slot-3']);
      expect(workspace.focusedSlotId).toBe('slot-3');
    });

    it('keeps the panes in tile order in two panes', () => {
      const workspace = createTestWorkspace('columns');
      workspace.focusSlot('slot-2');
      workspace.focusSlot('slot-4');
      expect(workspace.paneSlotIds).toEqual(['slot-1', 'slot-4']);
    });

    it('lets the panes trade sides when the new slot comes first', () => {
      const workspace = createTestWorkspace('columns');
      workspace.swapSlots('slot-3', 'slot-1');
      // Tiles: slot-3, slot-2, slot-1, slot-4. Panes: slot-3 (focused), slot-2.
      workspace.focusSlot('slot-4');
      expect(workspace.paneSlotIds).toEqual(['slot-2', 'slot-4']);
    });
  });

  it('never reorders the tiles', () => {
    const workspace = createTestWorkspace('single');
    workspace.focusSlot('slot-4');
    expect(workspace.slots.map((slot) => slot.id)).toEqual([
      'slot-1',
      'slot-2',
      'slot-3',
      'slot-4',
    ]);
  });
});

describe('focusTile', () => {
  it('focuses the slot of the Nth tile', () => {
    const workspace = createTestWorkspace('grid');
    workspace.focusTile(2);
    expect(workspace.focusedSlotId).toBe('slot-3');
  });

  it('follows the tile order after a swap', () => {
    const workspace = createTestWorkspace('grid');
    workspace.swapSlots('slot-1', 'slot-4');
    workspace.focusTile(0);
    expect(workspace.focusedSlotId).toBe('slot-4');
  });
});
