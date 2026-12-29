import { monsterEntryOpener } from '@renderer/screens/bestiary/monsterEntryOpener';
import { openHunt } from '@renderer/screens/bestiary/openHunt';
import { showMonsterEntry } from '@renderer/screens/bestiary/showMonsterEntry';
import { showMonsterHunts } from '@renderer/screens/bestiary/showMonsterHunts';
import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
import { huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
import { huntPages } from '@renderer/stores/huntPages.svelte';
import { huntSearches } from '@renderer/stores/huntSearches.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { buildCharacter } from '@tests/renderer/support/buildCharacter';
import { stubFalconerApi } from '@tests/renderer/support/stubFalconerApi';
import { afterEach, describe, expect, it, vi } from 'vitest';

/** The stores keep their pages by character, so each test shows one of its own. */
function show(id: string, viewId: 'bestiary' | 'hunt'): void {
  workspace.slots[0].character = buildCharacter({ id, mode: 'minimal', viewId });
}

const neverAnswered = () => new Promise(() => {});

describe('links between the Bestiary and the Hunt screen', () => {
  afterEach(() => vi.unstubAllGlobals());

  describe('monsterEntryOpener', () => {
    it('has nothing to open for a monster without a bestiary id', () => {
      expect(monsterEntryOpener('nobody', 'slot-1', null)).toBeNull();
    });

    it('sends nothing until clicked, and opens the entry while there is no Cyclopedia', () => {
      const { invoke } = stubFalconerApi(neverAnswered);
      show('opener', 'hunt');

      const open = monsterEntryOpener('opener', 'slot-1', '42');
      expect(invoke).not.toHaveBeenCalled();
      open?.();

      expect(bestiaryPages.get('opener')).toMatchObject({ tab: 'bestiary', monsterId: '42' });
      expect(invoke.mock.calls).toEqual([['game-views:cyclopedia', { slotId: 'slot-1' }]]);
    });
  });

  describe('showMonsterEntry', () => {
    it('opens the monster’s details from any Bestiary page, asking only for the Cyclopedia', () => {
      const { invoke } = stubFalconerApi(neverAnswered);
      show('reader', 'hunt');
      bestiaryPages.change('reader', { tab: 'bosstiary', query: 'dragon', category: 'Undead' });

      showMonsterEntry('reader', 'slot-1', '42');

      expect(workspace.getCharacter('reader').viewId).toBe('bestiary');
      expect(bestiaryPages.get('reader')).toMatchObject({ tab: 'bestiary', monsterId: '42' });
      expect(invoke.mock.calls).toEqual([['game-views:cyclopedia', { slotId: 'slot-1' }]]);
    });
  });

  describe('openHunt', () => {
    it('shows that hunt on the Hunt screen, reading only the Cyclopedia', () => {
      const { invoke } = stubFalconerApi(neverAnswered);
      show('hunter', 'bestiary');

      openHunt('hunter', 'slot-1', 'rat-hunt');

      expect(workspace.getCharacter('hunter').viewId).toBe('hunt');
      expect(huntPages.openHunt('hunter')).toBe('rat-hunt');
      expect(invoke.mock.calls.map(([channel]) => channel)).toEqual(['game-views:cyclopedia']);
    });
  });

  describe('showMonsterHunts', () => {
    it('shows the hunt list searched for the monster, sending nothing', () => {
      const { invoke } = stubFalconerApi();
      show('searcher', 'bestiary');
      huntAnalyses.change('searcher', { view: 'analysis' });

      showMonsterHunts('searcher', 'Falcon Knight');

      expect(workspace.getCharacter('searcher').viewId).toBe('hunt');
      expect(huntSearches.get('searcher')).toBe('Falcon Knight');
      expect(huntAnalyses.get('searcher').view).toBe('list');
      expect(huntPages.openHunt('searcher')).toBeNull();
      expect(invoke).not.toHaveBeenCalled();
    });
  });
});
