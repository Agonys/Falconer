/** Where an item sits, as the game's messages point at it. */
export type ItemPlace =
  | { container: 'backpack' | 'satchel'; index: number }
  | { container: 'equipment'; slot: string };

/** The item the player clicked: its place alone could hold another one by now. */
export interface ItemTarget {
  place: ItemPlace;
  uid: number;
}

export type LootDestination = 'backpack' | 'satchel';

/** One click in an item's menu. */
export type ItemAction =
  /** Puts it on; a worn one comes off. */
  | { type: 'equip' }
  | { type: 'lock-sell'; isLocked: boolean }
  | { type: 'loot-destination'; destination: LootDestination }
  | { type: 'analyzer-value'; mode: 'npc' | 'auction' }
  | { type: 'analyzer-value'; mode: 'custom'; value: number }
  /** For good. `count`: how many the button said, of the stack or of its kind in that bag. */
  | { type: 'destroy'; isWholeKind: boolean; count: number };
