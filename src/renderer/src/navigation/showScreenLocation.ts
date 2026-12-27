import { adventurePages } from '@renderer/stores/adventurePages.svelte';
import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
import { huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
import { huntPages } from '@renderer/stores/huntPages.svelte';
import { imbuingWindows } from '@renderer/stores/imbuingWindows.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import type { ScreenLocation } from './ScreenLocation';

/**
 * Puts a character's screens back where they were. Sends at most what a click there does: one
 * message, or none.
 */
export function showScreenLocation(
  characterId: string,
  slotId: string,
  location: ScreenLocation,
): void {
  workspace.openView(characterId, location.viewId);

  if ('isImbuing' in location) {
    if (location.isImbuing) imbuingWindows.restore(characterId, slotId);
    else imbuingWindows.hide(characterId);
    return;
  }

  if ('bossId' in location) {
    adventurePages.show(characterId, location.tab);
    adventurePages.showBoss(characterId, location.bossId);
    adventurePages.loadBosses(slotId);
    return;
  }

  if ('huntView' in location) {
    adventurePages.show(characterId, location.tab);
    huntAnalyses.change(characterId, { view: location.huntView });
    huntPages.restore(characterId, location.huntId);
    if (location.huntId) cyclopedia.request(slotId);
    return;
  }

  if ('monsterId' in location) {
    bestiaryPages.change(characterId, { tab: location.tab, monsterId: location.monsterId });
    if (location.tab === 'bosstiary') bestiaryPages.loadBosses(slotId);
    else bestiaryPages.loadMonsters(slotId);
  }
}
