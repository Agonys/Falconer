import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

const ids = (workspace: ReturnType<typeof createTestWorkspace>) =>
  workspace.mountedSlots.map((slot) => slot.id);

describe('mountedSlots', () => {
  it('keeps every minimal character’s pane while another slot is shown', () => {
    const workspace = createTestWorkspace();
    for (const slot of workspace.slots.slice(0, 2)) {
      if (slot.character) slot.character.mode = 'minimal';
    }

    workspace.showFullSize(1);

    expect(ids(workspace)).toEqual(['slot-1', 'slot-2']);
  });

  it('has a regular character’s pane only while it is on screen', () => {
    const workspace = createTestWorkspace();
    workspace.showFullSize(2);

    expect(ids(workspace)).toEqual(['slot-3']);
  });
});
