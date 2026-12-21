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
        characterNames: [],
      })),
    );
  });
});

describe('showAccount', () => {
  it("shows the account's last character while on the character list", () => {
    const workspace = new Workspace(createEmptySlots());
    workspace.showAccount('slot-2', { lastPlayedName: 'Sekional', characterNames: ['Sekional'] });

    expect(workspace.getSlot('slot-2')).toMatchObject({
      isLoggedIn: true,
      rememberedName: 'Sekional',
    });
  });

  it('marks the slot signed out', () => {
    const workspace = new Workspace(createEmptySlots());
    workspace.showAccount('slot-2', { lastPlayedName: 'Sekional', characterNames: ['Sekional'] });
    workspace.showAccount('slot-2', null);

    expect(workspace.getSlot('slot-2').isLoggedIn).toBe(false);
  });
});

describe('startMinimal', () => {
  it('gives a signed-in slot on the character list a minimal character', () => {
    const workspace = new Workspace(createEmptySlots());
    workspace.showAccount('slot-2', { lastPlayedName: 'Sekional', characterNames: ['Sekional'] });

    expect(workspace.startMinimal('slot-2', 'Sekional')).toBe(true);
    expect(workspace.getSlot('slot-2').character).toMatchObject({
      name: 'Sekional',
      mode: 'minimal',
    });
  });

  it('does nothing for a signed-out slot or one that already has a character', () => {
    const workspace = new Workspace(createEmptySlots());
    expect(workspace.startMinimal('slot-2', 'Sekional')).toBe(false);

    workspace.showAccount('slot-2', { lastPlayedName: 'Sekional', characterNames: ['Sekional'] });
    workspace.startMinimal('slot-2', 'Sekional');

    expect(workspace.startMinimal('slot-2', 'Otag')).toBe(false);
    expect(workspace.getSlot('slot-2').character?.name).toBe('Sekional');
  });

  it('keeps the account characters while on the list, and drops them signed out', () => {
    const workspace = new Workspace(createEmptySlots());
    workspace.showAccount('slot-1', { lastPlayedName: 'A', characterNames: ['A', 'B'] });
    expect(workspace.getSlot('slot-1').characterNames).toEqual(['A', 'B']);

    workspace.showAccount('slot-1', null);
    expect(workspace.getSlot('slot-1').characterNames).toEqual([]);
  });
});
