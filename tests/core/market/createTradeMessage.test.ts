import { createTradeMessage } from '@core/market/createTradeMessage';
import { isTraderTradeRequest } from '@main/ipc/handlers/isTraderTradeRequest';
import { describe, expect, test } from 'vitest';

describe('createTradeMessage', () => {
  test.each(['shop-buy', 'shop-sell', 'valuables-buy'] as const)('%s', (type) => {
    expect(createTradeMessage({ type, itemId: 7368, amount: 4 })).toEqual({
      type,
      itemId: 7368,
      amount: 4,
    });
  });
});

describe('isTraderTradeRequest', () => {
  const trade = { type: 'shop-buy', itemId: 1, amount: 1 };

  test('takes a trade', () => {
    expect(isTraderTradeRequest({ slotId: 'slot-1', trade })).toBe(true);
  });

  test.each([
    { type: 'market-accept-offer' },
    { itemId: '1' },
    { amount: 0 },
    { amount: 1.5 },
    { amount: Number.NaN },
  ])('refuses %o', (change) => {
    expect(isTraderTradeRequest({ slotId: 'slot-1', trade: { ...trade, ...change } })).toBe(false);
  });
});
