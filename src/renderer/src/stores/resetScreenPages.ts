import { screenHistory } from '@renderer/navigation/ScreenHistory';
import type { Character } from '@renderer/types/character';
import { adventurePages } from './adventurePages.svelte';
import { bestiaryPages } from './bestiaryPages.svelte';
import { huntAnalyses } from './huntAnalyses.svelte';
import { huntFilters } from './huntFilters.svelte';
import { huntPages } from './huntPages.svelte';
import { huntRouteDrafts } from './huntRouteDrafts.svelte';
import { huntSearches } from './huntSearches.svelte';
import { imbuingWindows } from './imbuingWindows.svelte';
import { mapCameras } from './mapCameras';
import { marketPages } from './marketPages.svelte';

/** Every minimal screen of this character opens on its main page again, as at the app's start. */
export function resetScreenPages({ id: characterId, name }: Pick<Character, 'id' | 'name'>): void {
  adventurePages.reset(characterId);
  bestiaryPages.reset(characterId);
  huntAnalyses.reset(characterId);
  huntRouteDrafts.reset(characterId);
  huntFilters.reset(characterId);
  huntPages.reset(characterId);
  huntSearches.reset(characterId);
  imbuingWindows.reset(characterId);
  mapCameras.reset(name);
  marketPages.reset(characterId);
  screenHistory.reset(characterId);
}
