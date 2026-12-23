import { huntPages } from '@renderer/stores/huntPages.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';

/** A hunting spot's link: that hunt's details on the Hunt screen. It starts and changes nothing. */
export function openHunt(characterId: string, slotId: string, huntId: string): void {
  huntPages.open(characterId, slotId, huntId);
  workspace.openView(characterId, 'hunt');
}
