import type { DispatchDestination } from '@shared/views/DispatchLoot';
import { DISPATCH_DESTINATIONS } from './buildDispatchRows';
import type { LootPresetRow } from './buildLootPresetRows';

export interface BulkChoices {
  /** What "Take all / none" changes: every listed item but the coins. */
  takeIds: number[];
  /** What the button does next: false ("Take none") once every one is taken. */
  isTakeAll: boolean;
  /** null: the game hasn't said what is picked up, so nothing can be sent. */
  isKnown: boolean;
  /** For each place, the items that may go there and don't yet. */
  markIds: Record<DispatchDestination, number[]>;
  /** The listed items a mark can be on: coins aren't. */
  listedCount: number;
}

export function findBulkChoices(rows: readonly LootPresetRow[]): BulkChoices {
  const listed = rows.filter((row) => !row.isCoin);
  const isKnown = listed.every((row) => row.isTaken !== null);
  const toMark = (destination: DispatchDestination): number[] =>
    isKnown
      ? listed
          .filter((row) => row.blocked[destination] === null && row.destination !== destination)
          .map((row) => row.itemId)
      : [];

  return {
    takeIds: listed.map((row) => row.itemId),
    isTakeAll: !listed.every((row) => row.isTaken === true),
    isKnown,
    markIds: Object.fromEntries(
      DISPATCH_DESTINATIONS.map((destination) => [destination, toMark(destination)]),
    ) as BulkChoices['markIds'],
    listedCount: listed.length,
  };
}
