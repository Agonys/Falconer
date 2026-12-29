import HuntRoute from '@renderer/screens/hunt/route/HuntRoute.svelte';
import { huntKillRates } from '@renderer/stores/huntKillRates.svelte';
import { huntSearches } from '@renderer/stores/huntSearches.svelte';
import { ownViews } from '@renderer/stores/ownViews.svelte';
import type { HuntRouteView } from '@shared/views/HuntRoute';
import { stubFalconerApi } from '@tests/renderer/support/stubFalconerApi';
import { createHuntMonster } from '@tests/shared/support/createHuntMonster';
import { createHuntSummary } from '@tests/shared/support/createHuntSummary';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';

let answer: (rates: unknown) => void = () => {};
const { push } = stubFalconerApi(() => new Promise((resolve) => (answer = resolve)));

const ROUTE: HuntRouteView = {
  stops: [{ huntId: 'cave', tier: 0 }],
  activeIndex: null,
  lap: null,
  leaderName: null,
  leaderRoute: null,
  isPremium: true,
};

const CAVE = createHuntSummary({ id: 'cave', name: 'Cave' });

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
    if (name !== without) push({ slotId, name, view });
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

    push({ slotId: 'leaver', name: 'huntEntry', view: { place: { huntId: 'cave' } } });

    expect(draw('leaver')).toContain('Leave hunt');
  });

  test('draws only the searched monster of a hunt in the table', async () => {
    const monsters = ['Rat', 'Bat'].map((name) => createHuntMonster(name, { bestiaryId: name }));
    const hunts = [{ ...CAVE, monsters }];
    await readLaps('searcher');
    tellViews('searcher');

    expect(draw('searcher', 'searcher', hunts)).toContain('Rat');
    expect(draw('searcher', 'searcher', hunts)).toContain('Bat');

    huntSearches.set('searcher', 'rat');

    expect(draw('searcher', 'searcher', hunts)).toContain('Rat');
    expect(draw('searcher', 'searcher', hunts)).not.toContain('Bat');
  });

  test('puts the hunts of a set up, stopped route first and says so', async () => {
    const hunt = (id: string, monster: string) => ({
      ...CAVE,
      id,
      name: id,
      monsters: [
        { name: monster, outfitId: 1, outfitColors: null, bestiaryId: monster, elements: {} },
      ],
    });
    // The route's hunt is listed second, so only the sorting puts it first.
    const hunts = [hunt('swamp', 'Wasp'), hunt('cave', 'Troll')];
    await readLaps('planner');
    tellViews('planner');

    const body = draw('planner', 'planner', hunts);
    const table = body.slice(body.indexOf('Hunts for the bestiary'));

    expect(table).toContain("The selected route's hunts come first.");
    expect(table.indexOf('Troll')).toBeGreaterThan(-1);
    expect(table.indexOf('Troll')).toBeLessThan(table.indexOf('Wasp'));
  });
});
