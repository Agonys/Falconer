/** What a click in the Market asks the game for: all of it only reads. */
export type MarketAction =
  | { type: 'open-shop' }
  | { type: 'open-valuables' }
  | { type: 'open-auction' }
  /** null: Huntera Coins. */
  | { type: 'browse'; itemId: number | null }
  | { type: 'my-offers' }
  | { type: 'history' };
