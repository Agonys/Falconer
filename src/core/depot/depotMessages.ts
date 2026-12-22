import type { GameMessage } from '@core/protocol/messageTypes';
import type { DepotState } from './DepotState';

const CITY_SCENARIO_ID = 'main-city';
/** The wait the game's own window imposes after a sort. */
export const DEPOT_SORT_COOLDOWN_MS = 60_000;

/** The game shows its Depot button in the city alone. */
export function createDepotOpenMessage(scenarioId: string | null): GameMessage | null {
  return scenarioId === CITY_SCENARIO_ID ? { type: 'depot-open' } : null;
}

/** The server sorts by these categories, in this order; items in none go last. */
export function createDepotSortMessage(
  depot: DepotState | null,
  categories: string[],
  now: number,
): GameMessage | null {
  if (!depot?.slots) return null;
  if (depot.sortReadyAt !== null && depot.sortReadyAt > now) return null;

  return { type: 'sort-depot', categories };
}
