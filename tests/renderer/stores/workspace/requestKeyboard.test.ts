import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

describe('asking for the keyboard with the focus unchanged', () => {
  it('a tile picked again', () => {
    const workspace = createTestWorkspace('grid');

    workspace.pickTile('slot-1');
    workspace.pickTile('slot-1');

    expect(workspace.focusedSlotId).toBe('slot-1');
    expect(workspace.keyboardRequests).toBe(2);
  });

  it('F1–F4', () => {
    const workspace = createTestWorkspace('grid');

    workspace.focusTile(2);

    expect(workspace.focusedSlotId).toBe('slot-3');
    expect(workspace.keyboardRequests).toBe(1);
  });

  it('a layout button', () => {
    const workspace = createTestWorkspace('single');

    workspace.pickLayout('grid');

    expect(workspace.layoutId).toBe('grid');
    expect(workspace.keyboardRequests).toBe(1);
  });

  it('Ctrl+1–4 on the slot already full size', () => {
    const workspace = createTestWorkspace('grid');

    workspace.showFullSize(0);
    workspace.showFullSize(0);

    expect(workspace.keyboardRequests).toBe(2);
  });
});
