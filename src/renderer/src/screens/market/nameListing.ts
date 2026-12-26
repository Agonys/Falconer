import type { MarketItem } from '@shared/views/Market';

/** `abyss hammer (Tier 1)`, as the lists of offers and history name what they are about. */
export function nameListing(
  items: Map<number, MarketItem>,
  itemId: number | null,
  tier: number,
): string {
  if (itemId === null) return 'Huntera Coins';

  const name = items.get(itemId)?.stats.name ?? `item ${itemId}`;

  return tier > 0 ? `${name} (Tier ${tier})` : name;
}
