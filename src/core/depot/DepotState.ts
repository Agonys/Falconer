import type { CarriedItem } from '@core/session/SessionState';
import type { AccountChestState } from './AccountChestState';

/** The depot, from the player's click that opens it to the one that closes it. */
export interface DepotState {
  /** By position (`depot-update`); null until the server sent it. */
  slots: (CarriedItem | null)[] | null;
  /** The category order the player last sorted by; empty: never. */
  sortCategories: string[];
  /** When the next `sort-depot` may go (ms since 1970); null: now. */
  sortReadyAt: number | null;
  /** null until the player opened its tab and the server answered. */
  chest: AccountChestState | null;
}

export function createDepotState(): DepotState {
  return { slots: null, sortCategories: [], sortReadyAt: null, chest: null };
}
