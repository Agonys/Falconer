import { buildImbuingBill } from '@renderer/screens/character/imbuing/buildImbuingBill';
import { countOwned } from '@renderer/screens/character/imbuing/countOwned';
import { listImbuementLines } from '@renderer/screens/character/imbuing/listImbuementLines';
import type { ImbuingItem } from '@renderer/screens/character/imbuing/listImbuingItems';
import type { ImbuementOffer, ImbuementShrine } from '@shared/views/Imbuing';
import { describe, expect, test } from 'vitest';

const HOUR_MS = 3_600_000;

function offer(id: string, category: string, tier: number): ImbuementOffer {
  return {
    id,
    name: `Basic ${id}`,
    category,
    tier,
    description: '',
    price: 5000,
    protectionPrice: 10000,
    successPercent: 90,
    goldTokenPrice: 2,
    materials: [{ itemId: 200, name: 'test part', count: 25, available: 40 }],
  };
}

const SHRINE: ImbuementShrine = {
  removeCost: 15000,
  goldTokenItemId: 300,
  goldTokensAvailable: 4,
  durationMs: 20 * HOUR_MS,
  maxDurationMs: 60 * HOUR_MS,
  offers: [],
};
const CHOICES = { durationMultiplier: 1, useGoldTokens: false, protect: false };
const asSaid = (_itemId: number, available: number): number => available;

describe('listImbuementLines', () => {
  test('offers the categories the item names, up to its tier, and none it holds', () => {
    const offers = [
      offer('void-1', 'mana-leech', 1),
      offer('void-2', 'mana-leech', 2),
      offer('strike-1', 'critical-hit', 1),
      offer('chop-1', 'skill-axe', 1),
    ];
    const item = {
      item: {
        imbuable: [
          { category: 'mana-leech', maxTier: 1 },
          { category: 'critical-hit', maxTier: 3 },
        ],
      },
      slots: [{ id: 'strike-1' }, null],
    } as unknown as ImbuingItem;

    expect(listImbuementLines(offers, item).map(({ id, tiers }) => [id, tiers.length])).toEqual([
      ['void', 1],
    ]);
  });
});

describe('buildImbuingBill', () => {
  const void1 = offer('void-1', 'mana-leech', 1);

  test('grows materials, price and protection with the hunting time', () => {
    const choices = { ...CHOICES, durationMultiplier: 3, protect: true };
    const bill = buildImbuingBill(SHRINE, void1, choices, 0, 100_000, asSaid);

    expect(bill).toMatchObject({
      hours: 60,
      price: 45_000,
      protectionPrice: 30_000,
      successPercent: 100,
      costs: [{ need: 75, have: 40 }],
      blocked: 'Short of materials.',
    });
  });

  test('pays in gold tokens', () => {
    const bill = buildImbuingBill(
      SHRINE,
      void1,
      { ...CHOICES, useGoldTokens: true },
      0,
      100_000,
      asSaid,
    );

    expect(bill.costs).toEqual([{ itemId: 300, name: 'gold token', need: 2, have: 4 }]);
    expect(bill.blocked).toBeNull();
  });

  test('says when the gold is not enough', () => {
    expect(buildImbuingBill(SHRINE, void1, CHOICES, 0, 1, asSaid).blocked).toBe('Not enough gold.');
  });

  test('takes no more time than the slot has room for', () => {
    const choices = { ...CHOICES, durationMultiplier: 3 };
    const bill = buildImbuingBill(SHRINE, void1, choices, 30 * HOUR_MS, null, asSaid);

    expect(bill.durationMultiplier).toBe(1);
  });
});

describe('countOwned', () => {
  test("moves the shrine's count on by what is carried since", () => {
    expect(countOwned(200, 40, { 200: 5 }, { 200: 8 })).toBe(43);
    expect(countOwned(200, 40, { 200: 5 }, {})).toBe(35);
    expect(countOwned(200, 1, { 200: 5 }, {})).toBe(0);
  });
});
