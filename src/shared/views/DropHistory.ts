import type { ItemStats } from './Cyclopedia';
import type { LootRarity } from './HuntSummary';

/** How often main adds to a hunt's counted time while it hears it. */
export const HEARD_STEP_MS = 10_000;
/** How long a drop stays in "Latest drops". */
export const RECENT_DROPS_MS = 5 * 60_000;

/** What is known of an item that has dropped, the latest said. */
export interface DroppedItemFacts {
  stats: ItemStats;
  /** The NPCs' price in gold; null: the game gave none. */
  npcValue: number | null;
}

/** How many of one item a character got, at one rarity. */
export interface DropTotal {
  itemId: number;
  /** In the hunt it dropped in; null: the hunt's list didn't say. */
  rarity: LootRarity | null;
  count: number;
}

/** One stack as it came, kept for a few minutes. */
export interface RecentDrop extends DropTotal {
  character: string;
  /** When it came, on this machine's clock (ms since 1970). */
  at: number;
}

/** One character's loot: everything since we began, and its current or last hunt's. */
export interface CharacterDrops {
  character: string;
  lastDropAt: number;
  /** The hunt `hunt` counts (the game's start of it); null before one was seen. */
  huntStartedAt: number | null;
  /** How long we have heard that hunt run: what its rates are over. */
  huntCountedMs: number;
  /** When `huntCountedMs` was last added to, while the hunt runs; null once it ended. */
  huntHeardAt: number | null;
  allTime: DropTotal[];
  hunt: DropTotal[];
}

/** Everything the Drops page shows, and what is saved in `drop-history.json`. */
export interface DropHistory {
  characters: CharacterDrops[];
  /** The drops of the last `RECENT_DROPS_MS`, oldest first. */
  recent: RecentDrop[];
  items: Record<number, DroppedItemFacts>;
  /** For the category filters, as the game last listed them. */
  creatureProductIds: number[];
  imbuementMaterialIds: number[];
}
