import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';

/**
 * A hunt's monster: its details on the Bestiary screen. It sends what the rail's Bestiary does, at
 * most one `cyclopedia-request`.
 */
export function showMonsterEntry(characterId: string, slotId: string, monsterId: string): void {
  bestiaryPages.change(characterId, { tab: 'bestiary', monsterId });
  workspace.openView(characterId, 'bestiary');
  bestiaryPages.loadMonsters(slotId);
}
