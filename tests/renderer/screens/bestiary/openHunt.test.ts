import { openHunt } from '@renderer/screens/bestiary/openHunt';
import { huntPages } from '@renderer/stores/huntPages.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { buildCharacter } from '@tests/renderer/support/buildCharacter';
import { expect, it, vi } from 'vitest';

it('shows that hunt on the Hunt screen, reading only the Cyclopedia', () => {
  const values = { npc: {}, auction: {} };
  const invoke = vi.fn().mockResolvedValue({ cyclopedia: null, values, isAsked: false });
  vi.stubGlobal('window', { falconer: { invoke } });
  workspace.slots[0].character = buildCharacter({ mode: 'minimal', viewId: 'bestiary' });

  openHunt('character-1', 'slot-1', 'rat-hunt');

  expect(workspace.getCharacter('character-1').viewId).toBe('hunt');
  expect(huntPages.openHunt('character-1')).toBe('rat-hunt');
  expect(invoke.mock.calls.map(([channel]) => channel)).toEqual(['game-views:cyclopedia']);
});
