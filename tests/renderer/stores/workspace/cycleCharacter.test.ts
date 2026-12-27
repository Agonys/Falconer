import { Workspace } from '@renderer/stores/workspace.svelte';
import { buildCharacter } from '@tests/renderer/support/buildCharacter';
import { buildSlot } from '@tests/renderer/support/buildSlot';
import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

/** Tiles 1 and 3 have a logged-in character; 2 has none and 4's account is signed out. */
function createGappedWorkspace(): Workspace {
  return new Workspace([
    buildSlot({ id: 'slot-1', character: buildCharacter({ id: 'character-1' }) }),
    buildSlot({ id: 'slot-2' }),
    buildSlot({ id: 'slot-3', character: buildCharacter({ id: 'character-3' }) }),
    buildSlot({
      id: 'slot-4',
      character: buildCharacter({ id: 'character-4' }),
      isLoggedIn: false,
    }),
  ]);
}

describe('cycleCharacter', () => {
  it.each([
    { step: 1 as const, from: 'slot-4', to: 'slot-1' },
    { step: 1 as const, from: 'slot-1', to: 'slot-2' },
    { step: -1 as const, from: 'slot-1', to: 'slot-4' },
  ])('step $step goes from $from to $to, in tile order', ({ step, from, to }) => {
    const workspace = createTestWorkspace();
    workspace.focusSlot(from);

    workspace.cycleCharacter(step);

    expect(workspace.focusedSlotId).toBe(to);
    expect(workspace.paneSlotIds).toEqual([to]);
  });

  it('skips the slots with no logged-in character, both ways', () => {
    const workspace = createGappedWorkspace();

    workspace.cycleCharacter(1);
    expect(workspace.focusedSlotId).toBe('slot-3');

    workspace.cycleCharacter(1);
    expect(workspace.focusedSlotId).toBe('slot-1');

    workspace.cycleCharacter(-1);
    expect(workspace.focusedSlotId).toBe('slot-3');
  });

  it('only moves the focus between panes on screen', () => {
    const workspace = createTestWorkspace('grid');
    const panes = [...workspace.paneSlotIds];

    workspace.cycleCharacter(1);

    expect(workspace.focusedSlotId).toBe('slot-2');
    expect(workspace.paneSlotIds).toEqual(panes);
  });

  it('does nothing with a single character', () => {
    const workspace = new Workspace([
      buildSlot({ id: 'slot-1' }),
      buildSlot({ id: 'slot-2', character: buildCharacter({ id: 'character-2' }) }),
    ]);

    workspace.cycleCharacter(1);

    expect(workspace.focusedSlotId).toBe('slot-1');
    expect(workspace.keyboardRequests).toBe(0);
  });
});
