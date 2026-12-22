import type { DispatchView } from './DispatchLoot';

/** What the game said of a character's loot choices, in either mode (the Loot presets page). */
export interface LootSetup {
  /** The hunt the character is in; null elsewhere. */
  huntId: string | null;
  preset: Pick<DispatchView, 'disabledLootIds' | 'markedItemIds' | 'routes' | 'guildItemIds'>;
  /** null until the game said them. */
  favoriteHuntIds: string[] | null;
  imbuementMaterialIds: number[];
  creatureProductIds: number[];
}
