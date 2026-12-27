import { listMissingMarketActions } from '@renderer/screens/market/listMissingMarketActions';
import { describe, expect, test } from 'vitest';

const NOTHING = { market: null, catalog: null, traders: null };
const OFFERS = { tab: 'auction', listingTab: 'offers', selected: { itemId: 7, tier: 0 } } as const;
const LIST = { market: { summary: {}, book: null }, catalog: {}, traders: null } as never;

describe('listMissingMarketActions', () => {
  test('asks both traders for their tab', () => {
    expect(listMissingMarketActions({ ...OFFERS, tab: 'traders' }, NOTHING)).toEqual([
      { type: 'open-shop' },
      { type: 'open-valuables' },
    ]);
  });

  test("asks for the list, then the picked item's offers", () => {
    expect(listMissingMarketActions(OFFERS, NOTHING)).toEqual([{ type: 'open-auction' }]);
    expect(listMissingMarketActions(OFFERS, LIST)).toEqual([{ type: 'browse', itemId: 7 }]);
    expect(listMissingMarketActions({ ...OFFERS, selected: null }, LIST)).toEqual([]);
  });

  test('asks for my listings and the history on their tabs', () => {
    expect(listMissingMarketActions({ ...OFFERS, listingTab: 'mine' }, NOTHING)).toEqual([
      { type: 'my-offers' },
    ]);
    expect(listMissingMarketActions({ ...OFFERS, listingTab: 'history' }, NOTHING)).toEqual([
      { type: 'history' },
    ]);
  });
});
