// The window's copy of the core's item clicks: core and shared import nothing from each other.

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

/** One click in an item's menu, or one drop: at most one message. */
export type ItemAction =
  | { type: 'equip' }
  /** "Use" on a training weapon: starts training. */
  | { type: 'use' }
  | ({ type: 'move' } & ItemMove)
  /** "Store" or "Withdraw", with the depot open. */
  | { type: 'depot-transfer'; count: number; stackCount: number }
  | { type: 'lock-sell'; isLocked: boolean }
  | { type: 'loot-destination'; destination: LootDestination }
  | { type: 'analyzer-value'; mode: 'npc' | 'auction' }
  | { type: 'analyzer-value'; mode: 'custom'; value: number }
  /** `count`: how many the button said; nothing is sent when it is no longer so. */
  | { type: 'destroy'; isWholeKind: boolean; count: number };

export interface ItemClickRequest {
  slotId: string;
  target: ItemTarget;
  action: ItemAction;
}
