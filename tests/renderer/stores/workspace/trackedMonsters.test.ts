import { workspace } from '@renderer/stores/workspace.svelte';
import { MAX_TRACKED_MONSTERS } from '@shared/workspace/TrackedMonsters';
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
