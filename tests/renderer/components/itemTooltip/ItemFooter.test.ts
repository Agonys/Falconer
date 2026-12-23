import ItemFooter from '@renderer/components/itemTooltip/ItemFooter.svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

/** The figures shown in gold. */
function readGold(npcValue: number | undefined, auctionValue: number | undefined): string[] {
  const { body } = render(ItemFooter, { props: { npcValue, auctionValue, weight: 0 } });

  return [...body.matchAll(/<span class="[^"]*\btext-gold\b[^"]*">([^<]*)</g)].map(
    ([, figure]) => figure,
  );
}

describe('ItemFooter', () => {
  it('colours the higher price, whichever it is', () => {
    expect(readGold(800, 799)).toEqual(['800']);
    expect(readGold(799, 800)).toEqual(['800']);
  });

  it('colours both equal prices, and a price on its own', () => {
    expect(readGold(800, 800)).toEqual(['800', '800']);
    expect(readGold(800, undefined)).toEqual(['800']);
    expect(readGold(undefined, 799)).toEqual(['799']);
  });
});
