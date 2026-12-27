import HuntScreen from '@renderer/screens/hunt/HuntScreen.svelte';
import { adventurePages } from '@renderer/stores/adventurePages.svelte';
import type { AdventurePage } from './AdventurePage';
import { keepHuntScroll } from './adventureSubTabs';
import BossesView from './BossesView.svelte';

/** Adventures' pages in the order of their tabs. */
export const adventurePageList: AdventurePage[] = [
  {
    id: 'hunts',
    title: 'Hunts',
    screen: HuntScreen,
    open: (characterId) => adventurePages.showHunts(characterId),
    keepScroll: keepHuntScroll,
  },
  {
    id: 'bosses',
    title: 'Bosses',
    screen: BossesView,
    open: (characterId, slotId) => adventurePages.showBosses(characterId, slotId),
  },
];
