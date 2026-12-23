import { toCarriedItem } from '@core/messages/toCarriedItem';
import ItemCard from '@renderer/components/itemTooltip/ItemCard.svelte';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@renderer/library/itemDescriptions.svelte', () => ({
  itemDescriptions: { get: () => 'Old but sturdy.' },
}));

/** The card's text in reading order. */
function readCard(item: Parameters<typeof render<typeof ItemCard>>[1]): string {
  const { body } = render(ItemCard, item);

  return body
    .replace(/<!--.*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('ItemCard', () => {
  it('says an item’s sections in the design’s order', () => {
    const carried = toCarriedItem(
      {
        itemId: 22060,
        name: 'werewolf amulet',
        count: 3,
        tier: 1,
        slot: 'legs',
        classification: 2,
        armor: 8,
        weight: 500,
        imbuementSlots: 1,
        charges: 5,
        speedBonus: 2,
        protection: { fire: -5 },
      },
      false,
    );
    if (!carried) throw new Error('not an item');

    const item = { ...carried, npcValue: 3000, requirement: { level: 200 } };
    const text = readCard({ props: { item, name: 'werewolf amulet', wearer: null, nowMs: 0 } });

    expect(text).toBe(
      '×3 werewolf amulet T1 Legs Armor 8 Speed +2 Fire protection −5% Tier 1 bonus ' +
        'Transcendence 0.13% Physical protection +2% Magic protection +1% Empty slot ' +
        'Charges 5 Requires Level 200 3,000 NPC 15.00 oz Discharged Wear it to recharge with ' +
        '1 moonlight crystal from your backpack or satchel, or hand both in at the Valuables ' +
        'counter. Old but sturdy.',
    );
  });
});
