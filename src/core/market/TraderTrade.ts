/** A buy or a sale with one of the two traders: only the player's confirmation makes one. */
export interface TraderTrade {
  type: 'shop-buy' | 'shop-sell' | 'valuables-buy';
  itemId: number;
  amount: number;
}
