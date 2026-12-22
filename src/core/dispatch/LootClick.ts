import type { DispatchDestination } from './DispatchState';
import type { LootImportEntry } from './dispatchMessages';

/** One click of the player on a loot choice: at most one game message. */
export type LootClick =
  | { type: 'mark'; itemId: number; destination: DispatchDestination | null }
  | { type: 'take'; itemIds: number[]; isTaken: boolean }
  | {
      type: 'mark-all';
      itemIds: number[];
      destination: DispatchDestination;
      listedCount: number;
    }
  | { type: 'import'; entries: LootImportEntry[]; listedCount: number };
