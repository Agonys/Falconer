/** A new offer of the auction house: only the player's "Create offer" makes one. */
export interface OfferDraft {
  /** A sell offer or a buy order. */
  kind: 'sell' | 'buy';
  /** null: Huntera Coins. */
  itemId: number | null;
  /** 0: none. */
  tier: number;
  amount: number;
  piecePrice: number;
  isAnonymous: boolean;
}
