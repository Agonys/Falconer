/**
 * Offers of the auction house taken at one go: only the player's "Confirm buy" or "Confirm sell"
 * makes one. The server serves the better priced offers first, up to the named one.
 */
export interface OfferTake {
  /** The worst priced offer taken from. */
  offerId: string;
  /** Over all offers together. */
  amount: number;
}
