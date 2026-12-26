import { adventurePages } from '@renderer/stores/adventurePages.svelte';
import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
import { huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
import { huntFilters } from '@renderer/stores/huntFilters.svelte';
import { huntPages } from '@renderer/stores/huntPages.svelte';
import { huntSearches } from '@renderer/stores/huntSearches.svelte';
import { mapCameras } from '@renderer/stores/mapCameras';
import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

/** Leaves every screen of the character somewhere else than its main page. */
function browse(characterId: string): void {
  adventurePages.showBoss(characterId, 'oberon');
  bestiaryPages.change(characterId, { tab: 'bosstiary', monsterId: '42' });
  bestiaryPages.keepTileScroll(characterId, 100);
  huntAnalyses.change(characterId, { view: 'analysis' });
  huntAnalyses.keepScroll(characterId, 100);
  huntFilters.change(characterId, { sortBy: 'profit' });
  huntPages.keepListScroll(characterId, 100);
  huntSearches.set(characterId, 'rat');
  mapCameras.get(characterId).zoom(2);
}

function readPages(characterId: string) {
  return {
    boss: adventurePages.openBoss(characterId),
    bestiary: bestiaryPages.get(characterId),
    tileScroll: bestiaryPages.tileScroll(characterId),
    hunt: huntAnalyses.get(characterId),
    huntScroll: huntAnalyses.scroll(characterId),
    filter: huntFilters.get(characterId),
    listScroll: huntPages.listScroll(characterId),
    search: huntSearches.get(characterId),
    cellSize: mapCameras.get(characterId).cellSize,
  };
}

describe('Workspace.toggleMode', () => {
  it('opens the switched character’s minimal screens on their main pages, others as left', () => {
    const workspace = createTestWorkspace();
    const initial = readPages('character-unvisited');
    browse('character-1');
    browse('character-2');
    const left = readPages('character-2');

    workspace.toggleMode('character-1');

    expect(readPages('character-1')).toEqual(initial);
    expect(readPages('character-2')).toEqual(left);
  });

  it('keeps the pages on the switch to regular', () => {
    const workspace = createTestWorkspace();
    workspace.toggleMode('character-3');
    browse('character-3');
    const left = readPages('character-3');

    workspace.toggleMode('character-3');

    expect(readPages('character-3')).toEqual(left);
  });
});
