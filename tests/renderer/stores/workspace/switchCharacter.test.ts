import { createEmptySlots, Workspace } from '@renderer/stores/workspace.svelte';
import { describe, expect, it } from 'vitest';

function createMinimalWorkspace(): Workspace {
  const workspace = new Workspace(createEmptySlots());
  workspace.showAccount('slot-1', { lastPlayedName: 'A', characterNames: ['A', 'B'] });
  workspace.startMinimal('slot-1', 'A');

  return workspace;
}

describe('switchCharacter', () => {
  it('puts the other character in the slot, in minimal mode, on the same screen', () => {
    const workspace = createMinimalWorkspace();
    const viewId = workspace.getSlot('slot-1').character?.viewId;

    expect(workspace.switchCharacter('slot-1', 'B')).toBe(true);
    expect(workspace.getSlot('slot-1').character).toMatchObject({
      name: 'B',
      level: null,
      mode: 'minimal',
      viewId,
    });
  });

  it('does nothing for the same character, or a slot not in minimal mode', () => {
    const workspace = createMinimalWorkspace();

    expect(workspace.switchCharacter('slot-1', 'A')).toBe(false);
    expect(workspace.switchCharacter('slot-2', 'B')).toBe(false);
  });
});

describe('leaveCharacter', () => {
  it('leaves the slot signed in with nobody in game', () => {
    const workspace = createMinimalWorkspace();
    workspace.leaveCharacter('slot-1');

    expect(workspace.getSlot('slot-1')).toMatchObject({
      character: null,
      isLoggedIn: true,
      characterNames: ['A', 'B'],
    });
  });
});
