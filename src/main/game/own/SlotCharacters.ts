/** Whose connection each slot has. */
export interface SlotCharacters {
  /** In the game or not; null without a connection. */
  characterNameOf(slotId: string): string | null;
}
