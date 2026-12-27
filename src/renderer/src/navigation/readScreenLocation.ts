import { adventurePages } from '@renderer/stores/adventurePages.svelte';
import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
import { huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
import { huntPages } from '@renderer/stores/huntPages.svelte';
import { imbuingWindows } from '@renderer/stores/imbuingWindows.svelte';
import type { ScreenLocation } from './ScreenLocation';

/**
 * Where a character is, from what its screens keep. Only what the view shows: a page changed on
 * another screen is no step.
 */
export function readScreenLocation(characterId: string, viewId: string): ScreenLocation {
  if (viewId === 'hunt') {
    const tab = adventurePages.tab(characterId);
    if (tab === 'bosses') return { viewId, tab, bossId: adventurePages.openBoss(characterId) };

    const huntView = huntAnalyses.get(characterId).view;

    return { viewId, tab, huntView, huntId: huntPages.openHunt(characterId) };
  }

  if (viewId === 'bestiary') {
    const { tab, monsterId } = bestiaryPages.get(characterId);

    return { viewId, tab, monsterId: tab === 'bestiary' ? monsterId : null };
  }

  if (viewId === 'character') return { viewId, isImbuing: imbuingWindows.isOpen(characterId) };

  return { viewId };
}
