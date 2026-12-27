import { findMaxTraded } from '@renderer/screens/market/findMaxTraded';
import type { TraderRow } from '@renderer/screens/market/listTraderRows';
import { describe, expect, test } from 'vitest';

function row(offer: Partial<TraderRow['offer']>, price: number, count = 0): TraderRow {
  const stats = { name: 'thing' } as TraderRow['offer']['stats'];

  return {
    price,
    count,
    offer: {
      itemId: 1,
      buyPrice: price,
      sellPrice: null,
      currency: null,
      extraCosts: [],
      stats,
      ...offer,
    },
  };
}

describe('findMaxTraded', () => {
  test('sells what is carried', () => {
    expect(findMaxTraded('shop-sell', row({}, 5, 7), 0, {})).toBe(7);
  });

  test('buys what the gold pays for', () => {
    expect(findMaxTraded('shop-buy', row({}, 30), 100, {})).toBe(3);
    expect(findMaxTraded('shop-buy', row({}, 30), 10, {})).toBe(0);
    expect(findMaxTraded('shop-buy', row({}, 30), null, {})).toBeNull();
  });

  test('buys within the currency and every other item', () => {
    const offer = row(
      {
        currency: { itemId: 2, name: 'token' },
        extraCosts: [{ itemId: 3, name: 'amulet', count: 2 }],
      },
      2,
    );

    expect(findMaxTraded('valuables-buy', offer, 0, { 2: 10, 3: 5 })).toBe(2);
    expect(findMaxTraded('valuables-buy', offer, 0, { 2: 10 })).toBe(0);
  });
});
