import { createOfferMessage } from '@core/market/createOfferMessage';
import type { OfferDraft } from '@core/market/OfferDraft';
import { isMarketOfferRequest } from '@main/ipc/handlers/isMarketOfferRequest';
import { describe, expect, test } from 'vitest';

const OFFER: OfferDraft = {
  kind: 'sell',
  itemId: 7368,
  tier: 0,
  amount: 4,
  piecePrice: 50,
  isAnonymous: false,
};

describe('createOfferMessage', () => {
  test('says neither a tier nor a name hidden when there is none', () => {
    expect(createOfferMessage(OFFER)).toEqual({
      type: 'market-create-offer',
      kind: 'sell',
      itemId: 7368,
      amount: 4,
      piecePrice: 50,
    });
  });

  test('says the tier, and that the offer is anonymous', () => {
    expect(createOfferMessage({ ...OFFER, tier: 2, isAnonymous: true })).toMatchObject({
      tier: 2,
      anonymous: true,
    });
  });
});

describe('isMarketOfferRequest', () => {
  test.each([{}, { itemId: null }, { kind: 'buy' }])('takes an offer with %o', (change) => {
    expect(isMarketOfferRequest({ slotId: 'slot-1', offer: { ...OFFER, ...change } })).toBe(true);
  });

  test.each([
    { kind: 'take' },
    { itemId: '1' },
    { tier: -1 },
    { amount: 0 },
    { amount: 1.5 },
    { piecePrice: 0 },
    { isAnonymous: 1 },
  ])('refuses %o', (change) => {
    expect(isMarketOfferRequest({ slotId: 'slot-1', offer: { ...OFFER, ...change } })).toBe(false);
  });
});
