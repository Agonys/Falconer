import { marketPages } from '@renderer/stores/marketPages.svelte';
import { ownConnections } from '@renderer/stores/ownConnections.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { stubFalconerApi } from '@tests/renderer/support/stubFalconerApi';
import { afterEach, describe, expect, test } from 'vitest';

const { invoke } = stubFalconerApi();

ownConnections.statuses['slot-1'] = { slotId: 'slot-1', state: 'in-game' } as never;

afterEach(() => invoke.mockClear());

function sentActions(): unknown[] {
  return invoke.mock.calls.map(([, request]) => request);
}

describe('marketPages', () => {
  test("shows the Huntera Coins' offers first, and asks nothing by being ensured", () => {
    expect(marketPages.ensure('new')).toMatchObject({
      tab: 'auction',
      listingTab: 'offers',
      selected: { itemId: null, tier: 0 },
    });
    expect(invoke).not.toHaveBeenCalled();
  });

  test('asks for the list, once, when the offers of a remembered item have none', () => {
    workspace.marketSpots = {
      back: { tab: 'auction', listingTab: 'offers', side: 'buy', selected: { itemId: 7, tier: 0 } },
    };
    marketPages.load('back', 'slot-1');

    expect(marketPages.ensure('back').selected).toEqual({ itemId: 7, tier: 0 });
    expect(sentActions()).toEqual([{ slotId: 'slot-1', action: { type: 'open-auction' } }]);
  });

  test("stars and unstars an item of one character's, sending nothing", () => {
    workspace.marketFavorites = {};
    marketPages.toggleFavorite('starrer', 7);
    marketPages.toggleFavorite('starrer', null);
    marketPages.toggleFavorite('starrer', 7);

    expect(workspace.marketFavorites).toEqual({ starrer: [null] });
    expect(invoke).not.toHaveBeenCalled();
  });

  test('keeps the tabs and the item through a fresh start of the screen', () => {
    marketPages.select('kept', 'slot-1', { itemId: null, tier: 0 });
    marketPages.chooseListing('kept', 'slot-1', 'history');
    marketPages.reset('kept');

    expect(marketPages.ensure('kept')).toMatchObject({
      listingTab: 'history',
      selected: { itemId: null, tier: 0 },
    });
    expect(sentActions()).toEqual([
      { slotId: 'slot-1', action: { type: 'browse', itemId: null } },
      { slotId: 'slot-1', action: { type: 'history' } },
    ]);
  });

  test('sends one message for a tab', () => {
    marketPages.chooseTab('tabs', 'slot-1', 'traders');

    expect(sentActions()).toEqual([{ slotId: 'slot-1', action: { type: 'open-shop' } }]);
  });
});
