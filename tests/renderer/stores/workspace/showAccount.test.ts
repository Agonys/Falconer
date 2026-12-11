import { createEmptySlots, Workspace } from '@renderer/stores/workspace.svelte';
import { describe, expect, it } from 'vitest';

describe('createEmptySlots', () => {
  it('starts four slots with nothing known', () => {
    expect(createEmptySlots()).toEqual(
      [1, 2, 3, 4].map((number) => ({
        id: `slot-${number}`,
        character: null,
        isLoggedIn: false,
        rememberedName: null,
        isSitePageOpen: false,
      })),
    );
  });
});

describe('showAccount', () => {
  it("shows the account's last character while on the character list", () => {
    const workspace = new Workspace(createEmptySlots());
    workspace.showAccount('slot-2', { lastPlayedName: 'Sekional' });

    expect(workspace.getSlot('slot-2')).toMatchObject({
      isLoggedIn: true,
      rememberedName: 'Sekional',
    });
  });

  it('marks the slot signed out', () => {
    const workspace = new Workspace(createEmptySlots());
    workspace.showAccount('slot-2', { lastPlayedName: 'Sekional' });
    workspace.showAccount('slot-2', null);

    expect(workspace.getSlot('slot-2').isLoggedIn).toBe(false);
  });
});
