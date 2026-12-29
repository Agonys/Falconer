import { createAcceptMessage } from '@core/market/createAcceptMessage';
import { isMarketAcceptRequest } from '@main/ipc/handlers/isMarketAcceptRequest';
import { describe, expect, test } from 'vitest';

const TAKE = { offerId: 'offer-1', amount: 4 };

describe('createAcceptMessage', () => {
  test('names the offer and the amount', () => {
    expect(createAcceptMessage(TAKE)).toEqual({ type: 'market-accept-offer', ...TAKE });
  });
});

describe('isMarketAcceptRequest', () => {
  test('takes an offer and an amount', () => {
    expect(isMarketAcceptRequest({ slotId: 'slot-1', take: TAKE })).toBe(true);
  });

  test.each([{ offerId: '' }, { offerId: 1 }, { amount: 0 }, { amount: 1.5 }])(
    'refuses %o',
    (change) => {
      expect(isMarketAcceptRequest({ slotId: 'slot-1', take: { ...TAKE, ...change } })).toBe(false);
    },
  );
});
