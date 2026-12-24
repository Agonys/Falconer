import { showMonsterEntry } from '@renderer/screens/bestiary/showMonsterEntry';
import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { buildCharacter } from '@tests/renderer/support/buildCharacter';
import { expect, it, vi } from 'vitest';

it('opens the monster’s details from any Bestiary page, asking only for the Cyclopedia', () => {
  const invoke = vi.fn(() => new Promise(() => {}));
  vi.stubGlobal('window', { falconer: { invoke } });
  workspace.slots[0].character = buildCharacter({ mode: 'minimal', viewId: 'hunt' });
  bestiaryPages.change('character-1', { tab: 'bosstiary', query: 'dragon', category: 'Undead' });

  showMonsterEntry('character-1', 'slot-1', '42');

  expect(workspace.getCharacter('character-1').viewId).toBe('bestiary');
  expect(bestiaryPages.get('character-1')).toMatchObject({ tab: 'bestiary', monsterId: '42' });
  expect(invoke.mock.calls).toEqual([['game-views:cyclopedia', { slotId: 'slot-1' }]]);
});
