import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

describe('showFullSize', () => {
  it('shows the Nth tile’s slot alone in one pane, focused', () => {
    const workspace = createTestWorkspace('grid');
    workspace.showFullSize(2);

    expect(workspace.layoutId).toBe('single');
    expect(workspace.paneSlotIds).toEqual(['slot-3']);
    expect(workspace.focusedSlotId).toBe('slot-3');
  });

  it('keeps remembering the layout it came from, not the full size', () => {
    const workspace = createTestWorkspace('grid');
    workspace.showFullSize(1);

    expect(workspace.preferences.layoutId).toBe('grid');
  });

  describe('while another slot is full size', () => {
    it('shows the new one, and still goes back to the first layout', () => {
      const workspace = createTestWorkspace('columns');
      workspace.showFullSize(0);
      workspace.showFullSize(3);
      workspace.backToLayout();

      expect(workspace.layoutId).toBe('columns');
      expect(workspace.paneSlotIds).toEqual(['slot-1', 'slot-2']);
    });
  });

  it('does nothing for a tile that isn’t there', () => {
    const workspace = createTestWorkspace('grid');
    workspace.showFullSize(4);

    expect(workspace.isFullSize).toBe(false);
  });
});
