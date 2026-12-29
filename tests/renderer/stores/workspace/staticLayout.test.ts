import { workspace } from '@renderer/stores/workspace.svelte';
import { describe, expect, it } from 'vitest';

describe('static layout', () => {
  it('is not obeyed while it cannot be switched', () => {
    workspace.toggleStaticLayout('third');

    expect(workspace.hasStaticLayout('third')).toBe(false);
    expect(workspace.preferences.staticLayoutCharacterIds).toContain('third');
    workspace.toggleStaticLayout('third');
  });

  it('is switched per character', () => {
    workspace.toggleStaticLayout('first');
    workspace.toggleStaticLayout('second');
    workspace.toggleStaticLayout('first');

    expect(workspace.preferences.staticLayoutCharacterIds).toEqual(['second']);
  });
});
