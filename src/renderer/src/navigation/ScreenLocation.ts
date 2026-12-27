import type { AdventureTab } from '@renderer/stores/adventurePages.svelte';
import type { BestiaryTab } from '@renderer/stores/bestiaryPages.svelte';
import type { HuntView } from '@renderer/stores/huntAnalyses.svelte';

/** A screen of minimal mode and the page inside it: one step of Back and Forward. */
export type ScreenLocation =
  | { viewId: 'hunt'; tab: AdventureTab; bossId: string | null }
  | { viewId: 'hunt'; tab: 'hunts'; huntView: HuntView; huntId: string | null }
  | { viewId: 'bestiary'; tab: BestiaryTab; monsterId: string | null }
  /** `isImbuing`: with the imbuement shrine window over it. */
  | { viewId: 'character'; isImbuing: boolean }
  | { viewId: string };
