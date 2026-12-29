import type { BestiaryHuntRow } from '@renderer/screens/hunt/route/listBestiaryRows';
import { sortBestiaryRows } from '@renderer/screens/hunt/route/sortBestiaryRows';
import type { RouteSortCategory, RouteSortDirection } from '@shared/settings/routeSort';
import { describe, expect, it } from 'vitest';

function row(name: string, values: Partial<BestiaryHuntRow> = {}): BestiaryHuntRow {
  return {
    hunt: {
      id: name,
      name,
      description: '',
      monsters: [],
      portraitIndex: 0,
      loot: [],
      tiers: [],
      bests: { solo: null, party: null },
    },
    monster: { name, outfitId: 1, outfitColors: null, bestiaryId: name, elements: {} },
    difficulty: null,
    lapMs: null,
    step: null,
    inHuntMs: null,
    laps: null,
    onRouteMs: null,
    ...values,
  };
}

const step = (left: number) => ({ tier: 0, progress: 100 - left, size: 100 });

/** In the default order. `Bat` and `Cyclops` have no value at all. */
const ROWS = [
  row('Rat', { lapMs: 300, inHuntMs: 20, onRouteMs: 1, step: step(5) }),
  row('Orc', { lapMs: 100, inHuntMs: 30, onRouteMs: 3, step: step(9) }),
  row('Cyclops'),
  row('Ape', { lapMs: 200, inHuntMs: 10, onRouteMs: 2, step: step(7) }),
  row('Bat'),
];

const names = (sortBy: RouteSortCategory, direction: RouteSortDirection, rows = ROWS) =>
  sortBestiaryRows(rows, { sortBy, direction, isRouteOnTop: true }, new Set()).map(
    ({ monster }) => monster.name,
  );

describe('sortBestiaryRows', () => {
  it('leaves the default order as it is, whatever the direction', () => {
    const listed = ['Rat', 'Orc', 'Cyclops', 'Ape', 'Bat'];

    expect(names('default', 'ascending')).toEqual(listed);
    expect(names('default', 'descending')).toEqual(listed);
  });

  it.each<{ sortBy: RouteSortCategory; ascending: string[] }>([
    { sortBy: 'lap', ascending: ['Orc', 'Ape', 'Rat'] },
    { sortBy: 'inHunt', ascending: ['Ape', 'Rat', 'Orc'] },
    { sortBy: 'onRoute', ascending: ['Rat', 'Ape', 'Orc'] },
    { sortBy: 'killsLeft', ascending: ['Rat', 'Ape', 'Orc'] },
  ])('sorts by $sortBy both ways, rows without a value last', ({ sortBy, ascending }) => {
    expect(names(sortBy, 'ascending')).toEqual([...ascending, 'Cyclops', 'Bat']);
    expect(names(sortBy, 'descending')).toEqual([...ascending.toReversed(), 'Cyclops', 'Bat']);
  });

  it('sorts by monster name both ways', () => {
    const sorted = ['Ape', 'Bat', 'Cyclops', 'Orc', 'Rat'];

    expect(names('name', 'ascending')).toEqual(sorted);
    expect(names('name', 'descending')).toEqual(sorted.toReversed());
  });

  it('keeps the default order between equal rows, in both directions', () => {
    const rows = [row('Rat', { onRouteMs: 5 }), row('Orc', { onRouteMs: 5 })];

    expect(names('onRoute', 'ascending', rows)).toEqual(['Rat', 'Orc']);
    expect(names('onRoute', 'descending', rows)).toEqual(['Rat', 'Orc']);
  });

  it('leaves the given rows untouched', () => {
    const rows = [...ROWS];
    sortBestiaryRows(
      rows,
      { sortBy: 'name', direction: 'ascending', isRouteOnTop: true },
      new Set(['Bat']),
    );

    expect(rows).toEqual(ROWS);
  });
});

describe('sortBestiaryRows with a running route', () => {
  const running = new Set(['Orc', 'Cyclops', 'Ape']);
  const onTop = (sortBy: RouteSortCategory, direction: RouteSortDirection) =>
    sortBestiaryRows(ROWS, { sortBy, direction, isRouteOnTop: true }, running).map(
      ({ monster }) => monster.name,
    );

  it('puts the route first in the default order, whatever the direction', () => {
    const listed = ['Orc', 'Cyclops', 'Ape', 'Rat', 'Bat'];

    expect(onTop('default', 'ascending')).toEqual(listed);
    expect(onTop('default', 'descending')).toEqual(listed);
  });

  it('sorts each group by itself, rows without a value last in theirs', () => {
    expect(onTop('lap', 'ascending')).toEqual(['Orc', 'Ape', 'Cyclops', 'Rat', 'Bat']);
    expect(onTop('lap', 'descending')).toEqual(['Ape', 'Orc', 'Cyclops', 'Rat', 'Bat']);
    expect(onTop('name', 'descending')).toEqual(['Orc', 'Cyclops', 'Ape', 'Rat', 'Bat']);
  });

  it('leaves the chosen order alone with the switch off', () => {
    const settings = { sortBy: 'lap', direction: 'ascending', isRouteOnTop: false } as const;

    expect(sortBestiaryRows(ROWS, settings, running).map(({ monster }) => monster.name)).toEqual(
      names('lap', 'ascending'),
    );
  });
});
