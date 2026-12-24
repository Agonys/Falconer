import { adventurePages } from '@renderer/stores/adventurePages.svelte';
import { huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
import { huntPages } from '@renderer/stores/huntPages.svelte';
import { huntSearches } from '@renderer/stores/huntSearches.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';

/** "View hunts": the Hunt screen's list, from its top, searched for the monster. */
export function showMonsterHunts(characterId: string, monsterName: string): void {
  adventurePages.showHunts(characterId);
  huntSearches.set(characterId, monsterName);
  huntAnalyses.change(characterId, { view: 'list' });
  huntPages.close(characterId);
  huntPages.keepListScroll(characterId, 0);
  workspace.openView(characterId, 'hunt');
}
