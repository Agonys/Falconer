import { Workspace } from '@renderer/stores/workspace.svelte';
import { buildCharacter } from '@tests/renderer/support/buildCharacter';
import { buildSlot } from '@tests/renderer/support/buildSlot';
import { describe, expect, it } from 'vitest';

describe('a new workspace', () => {
  const slots = [
    buildSlot({ id: 'slot-1', character: buildCharacter({ id: 'character-1' }) }),
    buildSlot({ id: 'slot-2' }),
  ];

  it('starts in one pane showing the first slot', () => {
    const workspace = new Workspace(slots);

    expect(workspace.layoutId).toBe('single');
    expect(workspace.paneSlotIds).toEqual(['slot-1']);
  });

  it('focuses the first slot', () => {
    const workspace = new Workspace(slots);

    expect(workspace.focusedSlotId).toBe('slot-1');
    expect(workspace.focusedCharacter?.id).toBe('character-1');
  });
});
