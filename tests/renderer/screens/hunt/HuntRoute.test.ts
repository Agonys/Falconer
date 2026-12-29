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

function draw(characterId: string, slotId = characterId, hunts = [CAVE]): string {
  return render(HuntRoute, { props: { characterId, slotId, hunts } }).body;
}

ownViews.follow();

const VIEWS = {
  huntRoute: ROUTE,
  huntEntry: { place: { huntId: null } },
  sheet: { bestiary: null },
};

function tellViews(slotId: string, without?: string): void {
  for (const [name, view] of Object.entries(VIEWS)) {
    if (name !== without) tell({ slotId, name, view });
  }
}

async function readLaps(characterId: string): Promise<void> {
  huntKillRates.load(characterId, characterId);
  answer({});
  await new Promise((resolve) => setTimeout(resolve));
}

describe('HuntRoute', () => {
  test('draws a spinner until the laps are in, for each character', async () => {
    tellViews('first');
    huntKillRates.load('first', 'First');

    expect(draw('first')).toContain('Loading');
    expect(draw('first')).not.toContain('Hunt route');

    answer({});
    await new Promise((resolve) => setTimeout(resolve));

    expect(draw('first')).toContain('1 of 1 laps not measured yet');
    expect(draw('second', 'first')).not.toContain('laps not measured');
  });

  test.each(Object.keys(VIEWS))('draws no page until the %s view is in', async (missing) => {
    await readLaps(missing);
    tellViews(missing, missing);

    expect(draw(missing)).not.toContain('Hunt route');
  });

  test('offers "Leave hunt" only while the character is in a hunt', async () => {
    await readLaps('leaver');
    tellViews('leaver');

    expect(draw('leaver')).not.toContain('Leave hunt');

    tell({ slotId: 'leaver', name: 'huntEntry', view: { place: { huntId: 'cave' } } });

    expect(draw('leaver')).toContain('Leave hunt');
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
    await readLaps('searcher');
    tellViews('searcher');

    expect(draw('searcher', 'searcher', hunts)).toContain('Rat');
    expect(draw('searcher', 'searcher', hunts)).toContain('Bat');

    huntSearches.set('searcher', 'rat');

    expect(draw('searcher', 'searcher', hunts)).toContain('Rat');
    expect(draw('searcher', 'searcher', hunts)).not.toContain('Bat');
  });
});
