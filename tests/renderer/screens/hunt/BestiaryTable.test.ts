import BestiaryTable from '@renderer/screens/hunt/route/BestiaryTable.svelte';
import type { BestiaryHuntRow } from '@renderer/screens/hunt/route/listBestiaryRows';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';

function row(number: number): BestiaryHuntRow {
  return {
    hunt: {
      id: `hunt-${number}`,
      name: `Hunt ${number}`,
      description: '',
      monsters: [],
      portraitIndex: 0,
      loot: [],
      tiers: [],
      bests: { solo: null, party: null },
    },
    monster: {
      name: 'Rat',
      outfitId: 21,
      outfitColors: null,
      bestiaryId: 'rat',
      elements: {},
    },
    difficulty: null,
    lapMs: null,
    step: null,
    inHuntMs: null,
    laps: null,
    onRouteMs: null,
  };
}

describe('BestiaryTable', () => {
  test('opens with the first rows only; the rest follow once the page is on screen', () => {
    const { body } = render(BestiaryTable, {
      props: {
        rows: Array.from({ length: 30 }, (_, number) => row(number)),
        canEdit: true,
        isRouteFull: false,
        routeIds: new Set<string>(),
        huntingId: null,
        onAdd: () => {},
      },
    });

    expect(body.match(/<li/g)).toHaveLength(20);
  });
});
