import { createEmptySlots, Workspace, workspace } from '@renderer/stores/workspace.svelte';
import { MAX_TRACKED_MONSTERS } from '@shared/workspace/TrackedMonsters';
import { buildInGameCharacter } from '@tests/renderer/support/buildInGameCharacter';
import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

function monster(id: string) {
  return { id, name: id, outfitId: 1, outfitColors: null };
}

describe('tracked monsters', () => {
  it('adds each once, up to the limit, per character', () => {
    for (let index = 0; index <= MAX_TRACKED_MONSTERS; index += 1) {
      workspace.trackMonster('first', monster(`monster${index}`));
    }
    workspace.trackMonster('second', monster('rat'));
    workspace.trackMonster('second', monster('rat'));

    expect(workspace.trackedMonsters.first).toHaveLength(MAX_TRACKED_MONSTERS);
    expect(workspace.trackedMonsters.second).toHaveLength(1);
  });

  it('marks a favourite and removes one', () => {
    workspace.trackMonster('third', monster('rat'));
    workspace.toggleFavouriteMonster('third', 'rat');
    expect(workspace.trackedMonsters.third?.[0]?.isFavourite).toBe(true);

    workspace.untrackMonster('third', 'rat');
    expect(workspace.trackedMonsters.third).toEqual([]);
  });
});

describe('tracked monsters kept by slot, from before', () => {
  const list = [{ ...monster('rat'), isFavourite: true }];
  const enter = (workspace: Workspace, slotId: string, name: string) =>
    workspace.showInGameCharacter(slotId, buildInGameCharacter({ name }));

  it('go to the first character seen in the slot, and only that one', () => {
    const workspace = createTestWorkspace();
    workspace.trackedMonsters = { 'character-slot-1': list, 'character-slot-2': list };

    enter(workspace, 'slot-1', 'Aldric');
    enter(workspace, 'slot-1', 'Elric');

    expect(workspace.trackedMonsters).toEqual({ Aldric: list, 'character-slot-2': list });
  });

  it('wait when the character already has a list of its own', () => {
    const workspace = createTestWorkspace();
    workspace.trackedMonsters = { Aldric: [], 'character-slot-1': list };

    enter(workspace, 'slot-1', 'Aldric');
    expect(workspace.trackedMonsters['character-slot-1']).toEqual(list);

    enter(workspace, 'slot-1', 'Elric');
    expect(workspace.trackedMonsters).toEqual({ Aldric: [], Elric: list });
  });

  it('are taken on going straight to minimal mode too', () => {
    const workspace = new Workspace(createEmptySlots());
    workspace.trackedMonsters = { 'character-slot-3': list };
    workspace.showAccount('slot-3', { characterNames: ['Corvin'], lastPlayedName: 'Corvin' });

    workspace.startMinimal('slot-3', 'Corvin');

    expect(workspace.trackedMonsters).toEqual({ Corvin: list });
  });
});
