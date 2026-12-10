import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

describe('setLayout', () => {
  describe('to a larger layout', () => {
    it('keeps the panes on screen and fills the new ones in tile order', () => {
      const workspace = createTestWorkspace('single');
      workspace.focusSlot('slot-3');
      workspace.setLayout('columns');
      expect(workspace.paneSlotIds).toEqual(['slot-1', 'slot-3']);
    });

    it('shows all four slots in tile order in four panes', () => {
      const workspace = createTestWorkspace('single');
      workspace.focusSlot('slot-4');
      workspace.setLayout('grid');
      expect(workspace.paneSlotIds).toEqual(['slot-1', 'slot-2', 'slot-3', 'slot-4']);
    });

    it('keeps the focus where it was', () => {
      const workspace = createTestWorkspace('single');
      workspace.focusSlot('slot-3');
      workspace.setLayout('grid');
      expect(workspace.focusedSlotId).toBe('slot-3');
    });
  });

  describe('to a smaller layout', () => {
    it('keeps the focused slot on screen when it would drop off', () => {
      const workspace = createTestWorkspace('grid');
      workspace.focusSlot('slot-4');
      workspace.setLayout('columns');
      expect(workspace.paneSlotIds).toEqual(['slot-1', 'slot-4']);
    });

    it('shows only the focused slot in one pane', () => {
      const workspace = createTestWorkspace('grid');
      workspace.focusSlot('slot-3');
      workspace.setLayout('single');
      expect(workspace.paneSlotIds).toEqual(['slot-3']);
    });
  });
});
