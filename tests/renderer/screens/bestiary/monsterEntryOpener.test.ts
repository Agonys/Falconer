import { monsterEntryOpener } from '@renderer/screens/bestiary/monsterEntryOpener';
import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { buildCharacter } from '@tests/renderer/support/buildCharacter';
import { expect, it, vi } from 'vitest';

it('has nothing to open for a monster without a bestiary id', () => {
  expect(monsterEntryOpener('character-1', 'slot-1', null)).toBeNull();
});

it('sends nothing until clicked, and opens the entry while there is no Cyclopedia', () => {
  const invoke = vi.fn(() => new Promise(() => {}));
  vi.stubGlobal('window', { falconer: { invoke } });
  workspace.slots[0].character = buildCharacter({ mode: 'minimal', viewId: 'hunt' });

  const open = monsterEntryOpener('character-1', 'slot-1', '42');
  expect(invoke).not.toHaveBeenCalled();
  open?.();

  expect(bestiaryPages.get('character-1')).toMatchObject({ tab: 'bestiary', monsterId: '42' });
  expect(invoke.mock.calls).toEqual([['game-views:cyclopedia', { slotId: 'slot-1' }]]);
});
