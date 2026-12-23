import { workspace } from '@renderer/stores/workspace.svelte';
import { describe, expect, it } from 'vitest';

describe('static layout', () => {
  it('is switched per character', () => {
    workspace.toggleStaticLayout('first');
    workspace.toggleStaticLayout('second');
    workspace.toggleStaticLayout('first');

    expect(workspace.preferences.staticLayoutCharacterIds).toEqual(['second']);
  });
});
