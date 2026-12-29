import { describeDamageTaken } from '@renderer/screens/hunt/detail/describeDamageTaken';
import {
  type ResistanceSort,
  sortDamageTaken,
} from '@renderer/screens/hunt/detail/sortDamageTaken';
import { describe, expect, it } from 'vitest';

const taken = describeDamageTaken({ fire: 75, energy: -5 });

function sortedElements(sort: ResistanceSort): string[] {
  return sortDamageTaken(taken, sort).map(({ element }) => element);
}

describe('sortDamageTaken', () => {
  it('keeps the game’s order', () => {
    expect(sortDamageTaken(taken, 'natural')).toEqual(taken);
  });

  it('puts the most resisted first and vulnerabilities last, ties in the game’s order', () => {
    expect(sortedElements('resistant-first')).toEqual([
      'fire',
      'physical',
      'earth',
      'ice',
      'death',
      'holy',
      'lifedrain',
      'energy',
    ]);
  });

  it('puts the most vulnerable first, ties in the game’s order', () => {
    expect(sortedElements('vulnerable-first')).toEqual([
      'energy',
      'physical',
      'earth',
      'ice',
      'death',
      'holy',
      'lifedrain',
      'fire',
    ]);
  });
});
