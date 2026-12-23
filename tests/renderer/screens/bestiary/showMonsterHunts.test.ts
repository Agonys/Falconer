import { showMonsterHunts } from '@renderer/screens/bestiary/showMonsterHunts';
import { huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
import { huntPages } from '@renderer/stores/huntPages.svelte';
import { huntSearches } from '@renderer/stores/huntSearches.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { buildCharacter } from '@tests/renderer/support/buildCharacter';
import { expect, it, vi } from 'vitest';

it('shows the hunt list searched for the monster, sending nothing', () => {
  const invoke = vi.fn();
  vi.stubGlobal('window', { falconer: { invoke } });
  workspace.slots[0].character = buildCharacter({ mode: 'minimal', viewId: 'bestiary' });
  huntAnalyses.change('character-1', { view: 'analysis' });

  showMonsterHunts('character-1', 'Falcon Knight');

  expect(workspace.getCharacter('character-1').viewId).toBe('hunt');
  expect(huntSearches.get('character-1')).toBe('Falcon Knight');
  expect(huntAnalyses.get('character-1').view).toBe('list');
  expect(huntPages.openHunt('character-1')).toBeNull();
  expect(invoke).not.toHaveBeenCalled();
});
