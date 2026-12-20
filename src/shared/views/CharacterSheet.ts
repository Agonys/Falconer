// The window's copy of the core's inventory and outfit: core and shared import nothing from
// each other.

import type { ItemStats } from './Cyclopedia';

export interface SheetItem {
  itemId: number;
  count: number;
  /** What it does, as the game said of this one. */
  stats: ItemStats;
  /** The NPCs' and the market's price of one; absent: not said. */
  npcValue?: number;
  auctionValue?: number;
}

/** What the Character screen is told of a slot's character, beyond its tile's numbers. */
export interface CharacterSheet {
  /** null until the player's own creature appeared. */
  outfit: {
    outfitId: number;
    colors: { head: number; body: number; legs: number; feet: number } | null;
    addons: number;
    mountId: number | null;
  } | null;
  /** null until `player-inventory` came. */
  inventory: {
    equipment: Record<string, SheetItem | null>;
    backpack: (SheetItem | null)[];
    satchel: (SheetItem | null)[];
  } | null;
  /** The gold carried; null until said. */
  gold: number | null;
  /** The Twitch viewer bonuses on: `twitch-stamina`, `twitch-loot`, `twitch-follow`. */
  twitchBonusIds: string[];
}
