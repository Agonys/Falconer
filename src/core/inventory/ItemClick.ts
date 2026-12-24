/** Where an item sits, as the game's messages point at it. */
export type ItemPlace =
  | { container: 'backpack' | 'satchel' | 'depot'; index: number }
  | { container: 'equipment'; slot: string };

/** The item the player clicked: its place alone could hold another one by now. */
export interface ItemTarget {
  place: ItemPlace;
  uid: number;
}

export type LootDestination = 'backpack' | 'satchel';

/** An item dropped on another place. What it says of both places is as the player saw them. */
export interface ItemMove {
  to: ItemPlace;
  /** What lies there; null: nothing. */
  toUid: number | null;
  /** How many go, of `stackCount`. */
  count: number;
  stackCount: number;
}

/** One click in an item's menu, or one drop. */
export type ItemAction =
  /** Puts it on; a worn one comes off. */
  | { type: 'equip' }
  /** Trains with it: the game's "Use", an `equip-item` of a training weapon. */
  | { type: 'use' }
  | ({ type: 'move' } & ItemMove)
  /** "Store" or "Withdraw", with the depot open: `count` of the stack's `stackCount`. */
  | { type: 'depot-transfer'; count: number; stackCount: number }
  | { type: 'lock-sell'; isLocked: boolean }
  | { type: 'loot-destination'; destination: LootDestination }
  | { type: 'analyzer-value'; mode: 'npc' | 'auction' }
  | { type: 'analyzer-value'; mode: 'custom'; value: number }
  /** For good. `count`: how many the button said, of the stack or of its kind in that bag. */
  | { type: 'destroy'; isWholeKind: boolean; count: number };
