import type { ItemTarget } from '@core/inventory/ItemClick';

/** One click in the depot's Account chest tab: at most one `account-chest` message. */
export type AccountChestAction =
  /** The tab clicked: the server answers with the chest. */
  | { type: 'open' }
  /** `count` of the `stackCount` the player saw. */
  | { type: 'deposit-item'; target: ItemTarget; count: number; stackCount: number }
  /** Without `to`, the server puts it where it would. */
  | {
      type: 'withdraw-item';
      pileId: string;
      count: number;
      stackCount: number;
      to?: 'backpack' | 'satchel';
    }
  | { type: 'deposit-gold' | 'withdraw-gold'; amount: number }
  | { type: 'unlock-slot'; slot: number }
  | { type: 'unlock-gold'; phase: number };
