import { filterHunts } from '@renderer/screens/hunt/list/filterHunts';
import { pickFavouriteHunts } from '@renderer/screens/hunt/list/pickFavouriteHunts';
import type { HuntSummary } from '@shared/views/HuntSummary';
import { createHuntSummary } from '@tests/shared/support/createHuntSummary';
import { describe, expect, it } from 'vitest';

const HUNTS = ['Rat Cellars', 'Demon Halls', 'Rat Nest'].map((name) =>
  createHuntSummary({ id: name, name }),
);

const names = (hunts: HuntSummary[]) => hunts.map(({ name }) => name);

describe('pickFavouriteHunts', () => {
  it('keeps the list’s order, not the order they were marked in', () => {
    const picked = pickFavouriteHunts(HUNTS, ['Rat Nest', 'Rat Cellars', 'gone-hunt']);

    expect(names(picked)).toEqual(['Rat Cellars', 'Rat Nest']);
  });

  it('follows the search, as the list does', () => {
    const picked = pickFavouriteHunts(filterHunts(HUNTS, 'rat'), ['Demon Halls', 'Rat Nest']);

    expect(names(picked)).toEqual(['Rat Nest']);
  });
});
