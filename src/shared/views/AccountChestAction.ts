// The window's copy of the core's account chest clicks: core and shared import nothing from each
// other.

import type { ItemTarget } from './ItemClick';

/** One click in the depot's Account chest tab: at most one message. */
export type AccountChestAction =
  | { type: 'open' }
  | { type: 'deposit-item'; target: ItemTarget; count: number; stackCount: number }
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
