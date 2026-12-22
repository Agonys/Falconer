// The window's copy of the core's item clicks: core and shared import nothing from each other.

export type ItemPlace =
  | { container: 'backpack' | 'satchel'; index: number }
  | { container: 'equipment'; slot: string };

/** The item the player clicked: its place alone could hold another one by now. */
export interface ItemTarget {
  place: ItemPlace;
  uid: number;
}

export type LootDestination = 'backpack' | 'satchel';

/** One click in an item's menu: at most one message. */
export type ItemAction =
  | { type: 'equip' }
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
