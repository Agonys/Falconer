import { Workspace } from '@renderer/stores/workspace.svelte';
import { buildCharacter } from '@tests/renderer/support/buildCharacter';
import { buildSlot } from '@tests/renderer/support/buildSlot';
import { describe, expect, it } from 'vitest';

describe('characters', () => {
  it('lists the characters in game, in tile order, skipping slots without one', () => {
    const workspace = new Workspace([
      buildSlot({ id: 'slot-1', character: buildCharacter({ id: 'character-1' }) }),
      buildSlot({ id: 'slot-2' }),
      buildSlot({ id: 'slot-3', character: buildCharacter({ id: 'character-3' }) }),
    ]);
    expect(workspace.characters.map((character) => character.id)).toEqual([
      'character-1',
      'character-3',
    ]);
  });
});

describe('focusedCharacter', () => {
  it('is null while the focused slot has no character', () => {
    const workspace = new Workspace([buildSlot({ id: 'slot-1' })]);
    expect(workspace.focusedCharacter).toBeNull();
  });
});
