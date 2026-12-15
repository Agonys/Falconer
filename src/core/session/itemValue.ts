import type { SessionState } from './SessionState';

/** Coins the game lists no price for: a gold coin is one gold. */
const GOLD_COIN_ID = 3031;

/**
 * One of an item, in gold, as the game's analyzer counts it: the NPC price, unless the player
 * chose the market's or their own for it. The market's alone isn't trusted: for an item hardly
 * anyone trades it can be millions. 0 when the game gave no price.
 */
export function itemValue(
  itemId: number,
  { itemValues, analyzerValues }: Pick<SessionState, 'itemValues' | 'analyzerValues'>,
): number {
  const npc = itemValues.npc[itemId] ?? (itemId === GOLD_COIN_ID ? 1 : 0);
  const choice = analyzerValues[itemId];

  if (choice?.mode === 'custom') return choice.value ?? 0;
  if (choice?.mode === 'auction') return itemValues.auction[itemId] ?? npc;
  return npc;
}

/** `{ itemId: count }` in gold. */
export function valueOfItems(
  counts: Record<number, number>,
  state: Pick<SessionState, 'itemValues' | 'analyzerValues'>,
): number {
  return Object.entries(counts).reduce(
    (sum, [itemId, count]) => sum + itemValue(Number(itemId), state) * count,
    0,
  );
}
