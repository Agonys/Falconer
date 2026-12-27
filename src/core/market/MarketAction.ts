/** What the Market asks the game for, by a click or on loading: all of it only reads. */
export type MarketAction =
  | { type: 'open-shop' }
  | { type: 'open-valuables' }
  | { type: 'open-auction' }
  /** null: Huntera Coins. */
  | { type: 'browse'; itemId: number | null }
  | { type: 'my-offers' }
  | { type: 'history' };
