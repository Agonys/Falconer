import type { CarriedItem, Inventory } from '@core/session/SessionState';

/** What an item can be clicked in: what is carried and, while it is open, the depot. */
export type ItemContainers = Inventory & { depot?: (CarriedItem | null)[] };
