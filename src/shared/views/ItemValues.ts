/** The game's prices by item id (`item-values`). */
export interface ItemValues {
  npc: Record<number, number>;
  auction: Record<number, number>;
}
