import type { DispatchRow } from './buildDispatchRows';

/** How many items the marks send, and the gold the sold ones bring. */
export function getDispatchTotals(rows: readonly DispatchRow[]): { count: number; gold: number } {
  let count = 0;
  let gold = 0;
  for (const { isMarked, destination, counts, unitPrice } of rows) {
    if (!isMarked) continue;

    count += counts[destination];
    if (destination === 'sell') gold += counts.sell * (unitPrice ?? 0);
  }

  return { count, gold };
}
