import {
  findCrossedPrice,
  findListingFee,
  findMaxBuyAmount,
  findMaxTaken,
} from '@renderer/screens/market/tradeRules';
import type { MarketOffer } from '@shared/views/Market';
import { describe, expect, test } from 'vitest';

const FEES = { feePercent: 2, feeMinimum: 20 };

function offer(kind: 'buy' | 'sell', piecePrice: number, isMine = false): MarketOffer {
  return { id: 'a', kind, itemId: 1, tier: 0, amount: 10, piecePrice, endsAt: 0, isMine, who: 'x' };
}

describe('tradeRules', () => {
  test('takes 2% of a listing, at least 20 gold', () => {
    expect(findListingFee(100, FEES)).toBe(20);
    expect(findListingFee(10_000, FEES)).toBe(200);
  });

  test('counts the fee in what a buy order can ask for', () => {
    expect(findMaxBuyAmount(100, 1000, 10_000, FEES)).toBe(9);
    expect(findMaxBuyAmount(1000, 102_000, 10_000, FEES)).toBe(100);
    expect(findMaxBuyAmount(100, 10, 10_000, FEES)).toBe(0);
    expect(findMaxBuyAmount(1, 1_000_000, 10, FEES)).toBe(10);
  });

  test('limits an offer taken by the gold, or by what is owned', () => {
    expect(findMaxTaken(offer('sell', 100), 350, null)).toBe(3);
    expect(findMaxTaken(offer('buy', 100), 0, 4)).toBe(4);
  });

  test("finds another's offer a new one would cross", () => {
    const buys = [offer('buy', 90), offer('buy', 200, true)];

    expect(findCrossedPrice('sell', 90, buys, [])).toBe(90);
    expect(findCrossedPrice('sell', 91, buys, [])).toBeNull();
    expect(findCrossedPrice('buy', 50, buys, [offer('sell', 50)])).toBe(50);
  });
});
