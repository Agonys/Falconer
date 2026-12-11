import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

describe('backToLayout', () => {
  it('brings back the layout and the panes from before full size', () => {
    const workspace = createTestWorkspace('columns');
    workspace.focusSlot('slot-4');
    workspace.showFullSize(1);
    workspace.backToLayout();

    expect(workspace.layoutId).toBe('columns');
    expect(workspace.paneSlotIds).toEqual(['slot-2', 'slot-4']);
    expect(workspace.isFullSize).toBe(false);
  });

  it('keeps the focus on the slot that was full size, when it is among the panes', () => {
    const workspace = createTestWorkspace('grid');
    workspace.showFullSize(2);
    workspace.backToLayout();

    expect(workspace.focusedSlotId).toBe('slot-3');
  });

  it('gives the focus to the first pane when the slot that was full size isn’t among them', () => {
    const workspace = createTestWorkspace('columns');
    workspace.showFullSize(3);
    workspace.backToLayout();

    expect(workspace.focusedSlotId).toBe('slot-1');
  });

  it('does nothing when no slot is full size', () => {
    const workspace = createTestWorkspace('grid');
    workspace.focusSlot('slot-2');
    workspace.backToLayout();

    expect(workspace.layoutId).toBe('grid');
    expect(workspace.focusedSlotId).toBe('slot-2');
  });

  describe('after a swap while full size', () => {
    it('shows the swap in the layout it goes back to', () => {
      const workspace = createTestWorkspace('columns');
      workspace.showFullSize(0);
      workspace.swapSlots('slot-2', 'slot-3');
      workspace.backToLayout();

      expect(workspace.paneSlotIds).toEqual(['slot-1', 'slot-3']);
      expect(workspace.slots.map((slot) => slot.id)).toEqual([
        'slot-1',
        'slot-3',
        'slot-2',
        'slot-4',
      ]);
    });
  });
});

describe('setLayout while a slot is full size', () => {
  it('picking the layout it came from is the same as going back', () => {
    const workspace = createTestWorkspace('columns');
    workspace.focusSlot('slot-4');
    workspace.showFullSize(1);
    workspace.setLayout('columns');

    expect(workspace.paneSlotIds).toEqual(['slot-2', 'slot-4']);
    expect(workspace.isFullSize).toBe(false);
  });

  it('picking another layout leaves full size behind', () => {
    const workspace = createTestWorkspace('columns');
    workspace.showFullSize(2);
    workspace.setLayout('grid');
    workspace.backToLayout();

    expect(workspace.layoutId).toBe('grid');
    expect(workspace.preferences.layoutId).toBe('grid');
  });
});
