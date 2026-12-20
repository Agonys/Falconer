import type { DispatchDestination } from '@shared/views/DispatchLoot';
import { DISPATCH_DESTINATIONS, type DispatchRow } from './buildDispatchRows';

/** Why the row can't go there, in the game's words; null: it can. */
export function whyCannotGo(
  row: DispatchRow,
  destination: DispatchDestination,
  isInGuild: boolean,
): string | null {
  if (destination === 'sell' && row.unitPrice === null) return 'The shop does not buy this';
  if (destination === 'guild' && !row.isGuildable)
    return 'The guild bank takes creature products only';
  if (destination === 'guild' && !isInGuild) return 'You are not in a guild';

  return row.counts[destination] === 0 ? 'No copy here can go there' : null;
}

/**
 * A click on the row, as the game has it: the next place it can go, and past the last one no mark
 * (null).
 */
export function chooseNextDestination(
  row: DispatchRow,
  isInGuild: boolean,
): DispatchDestination | null {
  const after = row.isMarked ? DISPATCH_DESTINATIONS.indexOf(row.destination) : -1;
  const next = DISPATCH_DESTINATIONS.find(
    (destination, index) => index > after && whyCannotGo(row, destination, isInGuild) === null,
  );

  return next ?? null;
}
