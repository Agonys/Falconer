import HuntRoute from '@renderer/screens/hunt/route/HuntRoute.svelte';
import { huntKillRates } from '@renderer/stores/huntKillRates.svelte';
import { huntSearches } from '@renderer/stores/huntSearches.svelte';
import { ownViews } from '@renderer/stores/ownViews.svelte';
import type { HuntRouteView } from '@shared/views/HuntRoute';
import type { HuntSummary } from '@shared/views/HuntSummary';
import { render } from 'svelte/server';
import { describe, expect, test, vi } from 'vitest';

let tell: (message: unknown) => void = () => {};
let answer: (rates: unknown) => void = () => {};
vi.stubGlobal('window', {
  falconer: {
    subscribe: (_channel: string, listener: (message: unknown) => void) => {
      tell = listener;

      return () => {};
    },
    invoke: () => new Promise((resolve) => (answer = resolve)),
  },
});

const ROUTE: HuntRouteView = {
  stops: [{ huntId: 'cave', tier: 0 }],
  activeIndex: null,
  lap: null,
  leaderName: null,
  leaderRoute: null,
  isPremium: true,
};

const CAVE: HuntSummary = {
  id: 'cave',
  name: 'Cave',
  description: '',
  monsters: [],
  portraitIndex: 0,
  loot: [],
  tiers: [],
  bests: { solo: null, party: null },
};

function draw(characterId: string, hunts = [CAVE]): string {
  return render(HuntRoute, { props: { characterId, slotId: 'slot', hunts } }).body;
}

describe('HuntRoute', () => {
  test('draws a spinner until the laps and the views are in, for each character', async () => {
    ownViews.follow();
    tell({ slotId: 'slot', name: 'huntRoute', view: ROUTE });
    huntKillRates.load('first', 'First');

    tell({ slotId: 'slot', name: 'huntEntry', view: { place: { huntId: null } } });
    tell({ slotId: 'slot', name: 'sheet', view: { bestiary: null } });

    expect(draw('first')).toContain('Loading');
    expect(draw('first')).not.toContain('Hunt route');

    answer({});
    await new Promise((resolve) => setTimeout(resolve));

    expect(draw('first')).toContain('1 of 1 laps not measured yet');
    expect(draw('second')).not.toContain('laps not measured');
  });

  test('offers "Leave hunt" only while the character is in a hunt', () => {
    expect(draw('first')).not.toContain('Leave hunt');

    tell({ slotId: 'slot', name: 'huntEntry', view: { place: { huntId: 'cave' } } });

    expect(draw('first')).toContain('Leave hunt');
  });

  test('draws only the searched monster of a hunt in the table', async () => {
    const monsters = ['Rat', 'Bat'].map((name) => ({
      name,
      outfitId: 1,
      outfitColors: null,
      bestiaryId: name,
      elements: {},
    }));
    const hunts = [{ ...CAVE, monsters }];
    huntKillRates.load('searcher', 'Searcher');
    answer({});
    await new Promise((resolve) => setTimeout(resolve));

    expect(draw('searcher', hunts)).toContain('Rat');
    expect(draw('searcher', hunts)).toContain('Bat');

    huntSearches.set('searcher', 'rat');

    expect(draw('searcher', hunts)).toContain('Rat');
    expect(draw('searcher', hunts)).not.toContain('Bat');
  });
});
