import type { TraderTrade } from '@shared/views/Market';
import type { TraderRow } from './listTraderRows';

/**
 * How many one trade may take, as the game's page counts it: selling, what the backpack may
 * sell; buying, what the gold or the currency pays for, within every other item asked for.
 * null: no limit known.
 */
export function findMaxTraded(
  type: TraderTrade['type'],
  { offer, price, count }: TraderRow,
  gold: number | null,
  wallet: Record<number, number>,
): number | null {
  if (type === 'shop-sell') return count;

  const money = offer.currency ? (wallet[offer.currency.itemId] ?? 0) : gold;
  const limits = offer.extraCosts.map((cost) =>
    Math.floor((wallet[cost.itemId] ?? 0) / cost.count),
  );
  if (money !== null && price > 0) limits.push(Math.floor(money / price));

  return limits.length > 0 ? Math.min(...limits) : null;
}
