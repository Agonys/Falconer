import type { CarriedItem } from '@core/session/SessionState';

/** A stack in the account chest; its item's `uid` changes with every update, its `id` doesn't. */
export interface AccountChestPile {
  id: string;
  item: CarriedItem;
}

/** The account chest, shared by the account's characters (`account-chest-update`). */
export interface AccountChestState {
  gold: number;
  /** How many times the gold capacity was expanded. */
  goldPhase: number;
  /** The slots opened. */
  slots: number;
  piles: AccountChestPile[];
  /** The server is doing something with it: nothing else is taken meanwhile. */
  isBusy: boolean;
}
