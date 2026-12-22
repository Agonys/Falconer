import type { CarriedItem } from '@core/session/SessionState';

/** The depot, from the player's click that opens it to the one that closes it. */
export interface DepotState {
  /** By position (`depot-update`); null until the server sent it. */
  slots: (CarriedItem | null)[] | null;
  /** The category order the player last sorted by; empty: never. */
  sortCategories: string[];
  /** When the next `sort-depot` may go (ms since 1970); null: now. */
  sortReadyAt: number | null;
}

export function createDepotState(): DepotState {
  return { slots: null, sortCategories: [], sortReadyAt: null };
}
