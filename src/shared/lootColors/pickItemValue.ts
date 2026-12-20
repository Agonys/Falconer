/** The item's menu → Analyzer value: how the player wants it counted. */
export interface AnalyzerChoice {
  mode: 'npc' | 'auction' | 'custom';
  /** The player's own price, with `custom`. */
  value?: number | null;
}

export interface ItemPrices {
  /** The item's choice in its menu → Analyzer value; none is `npc`. */
  analyzerValue: AnalyzerChoice | undefined;
  npc: number | null;
  auction: number | null;
}

/**
 * The value the item is coloured by, as its Analyzer value says: its own value, the auction price
 * or the NPC price. When the chosen price is missing (or 0), the other one; null when it has
 * neither.
 */
export function pickItemValue({ analyzerValue, ...prices }: ItemPrices): number | null {
  const mode = analyzerValue?.mode ?? 'npc';
  // A price of 0 is no price: the NPCs don't buy it, or nobody sold it.
  const npc = prices.npc || null;
  const auction = prices.auction || null;

  if (mode === 'custom' && typeof analyzerValue?.value === 'number') return analyzerValue.value;
  if (mode === 'auction') return auction ?? npc;

  return npc ?? auction;
}
