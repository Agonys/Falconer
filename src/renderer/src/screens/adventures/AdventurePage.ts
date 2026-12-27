import type { AdventureTab } from '@renderer/stores/adventurePages.svelte';
import type { Character } from '@renderer/types/character';
import type { Component } from 'svelte';

/** One page of Adventures: its tab and its screen. Its sub-tabs are in `adventureSubTabs`. */
export interface AdventurePage {
  id: AdventureTab;
  title: string;
  screen: Component<{ character: Character; slotId: string }>;
  /** The player's click on the page's tab: at most one message. */
  open(characterId: string, slotId: string): void;
  /** Before a click leaves what is shown: keeps where it was scrolled. */
  keepScroll?(characterId: string, scrollTop: number): void;
}
