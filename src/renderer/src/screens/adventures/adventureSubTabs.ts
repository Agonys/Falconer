import { type AdventureTab, adventurePages } from '@renderer/stores/adventurePages.svelte';
import { type HuntView, huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
import { huntPages } from '@renderer/stores/huntPages.svelte';

/** One sub-tab of an Adventures page. */
export interface AdventureSubTab {
  id: string;
  title: string;
  isChosen(characterId: string): boolean;
  /** The player's click, with where the screen is scrolled to. Sends nothing to the game. */
  show(characterId: string, scrollTop: number): void;
}

/** Before a click leaves the Hunts page's view: each view comes back where it was left. */
export function keepHuntScroll(characterId: string, scrollTop: number): void {
  // A hunt's details start at the top: the view under them keeps its own place.
  if (huntPages.openHunt(characterId)) return;

  if (huntAnalyses.get(characterId).view === 'list')
    huntPages.keepListScroll(characterId, scrollTop);
  else if (huntAnalyses.get(characterId).view === 'analysis')
    huntAnalyses.keepScroll(characterId, scrollTop);
}

function huntSubTab(view: HuntView, title: string): AdventureSubTab {
  return {
    id: view,
    title,
    isChosen: (characterId) => huntAnalyses.get(characterId).view === view,
    show: (characterId, scrollTop) => {
      keepHuntScroll(characterId, scrollTop);
      huntAnalyses.change(characterId, { view });
    },
  };
}

/** Each page's sub-tabs in their order: a new one is one entry here. */
export const adventureSubTabs: Record<AdventureTab, AdventureSubTab[]> = {
  hunts: [
    huntSubTab('list', 'List'),
    huntSubTab('analysis', 'Analysis'),
    huntSubTab('route', 'Route'),
  ],
  bosses: [
    {
      id: 'daily',
      title: 'Daily',
      isChosen: () => true,
      show: (characterId) => adventurePages.showBoss(characterId, null),
    },
  ],
};
