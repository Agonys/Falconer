import { createMarketMessage } from '@core/market/createMarketMessage';
import {
  coins,
  marketBrowseResult,
  marketEnter,
  marketOwned,
  valuablesOffers,
} from '@core/messages/handlers/market';
import { createSessionState } from '@core/session/SessionState';
import { describe, expect, test } from 'vitest';

const OFFER = {
  id: 'a',
  kind: 'sell',
  itemId: 7414,
  amount: 2,
  piecePrice: 50,
  endsAt: 1,
  mine: false,
  who: 'Anonymous',
};

const ENTER = {
  type: 'market-enter',
  ownedCounts: { '812': 1 },
  sellOfferKeys: ['812:0'],
  buyOfferKeys: [],
  myOfferCount: 0,
  offerLimit: 20,
  feePercent: 2,
  feeMinimum: 20,
};

describe('market handlers', () => {
  test('reads a book, with the tier 0 where an offer says none', () => {
    const state = createSessionState();

    marketBrowseResult.handle(
      {
        type: 'market-browse-result',
        itemId: 7414,
        sellOffers: [OFFER, { ...OFFER, id: 'b', tier: 2 }],
        buyOffers: [],
      },
      state,
    );

    expect(state.market.book?.sellOffers.map(({ tier }) => tier)).toEqual([0, 2]);
  });

  test('leaves the book alone when one offer is not as expected', () => {
    const state = createSessionState();

    const result = marketBrowseResult.handle(
      {
        type: 'market-browse-result',
        itemId: null,
        sellOffers: [{ ...OFFER, piecePrice: '50' }],
        buyOffers: [],
      },
      state,
    );

    expect(result).toBe(false);
    expect(state.market.book).toBeNull();
  });

  test('keeps what is owned current once the auction house was entered', () => {
    const state = createSessionState();
    const owned = { type: 'market-owned', ownedCounts: { '812': 3 }, ownedTiers: { '812:1': 1 } };

    marketOwned.handle(owned, state);
    expect(state.market.summary).toBeNull();

    marketEnter.handle(ENTER, state);
    marketOwned.handle(owned, state);

    expect(state.market.summary?.ownedCounts).toEqual({ '812': 3 });
    expect(state.market.summary?.ownedTiers).toEqual({ '812:1': 1 });
    expect(state.market.summary?.sellOfferKeys).toEqual(['812:0']);
  });

  test('reads the Valuables wallet by currency', () => {
    const state = createSessionState();

    valuablesOffers.handle(
      { type: 'valuables-offers', offers: [], wallet: [{ itemId: 22516, count: 22 }] },
      state,
    );

    expect(state.market.valuables?.wallet).toEqual({ 22516: 22 });
  });

  test('ignores a coin balance that is no number', () => {
    const state = createSessionState();

    expect(coins.handle({ type: 'coins', balance: 'many' }, state)).toBe(false);
    expect(state.market.coins).toBeNull();
  });
});

describe('createMarketMessage', () => {
  test('asks for the coins with no item', () => {
    expect(createMarketMessage({ type: 'browse', itemId: null })).toEqual({
      type: 'market-browse',
      itemId: null,
    });
  });
});
