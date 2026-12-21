import { readCharacterNames } from '@main/game/readCharacterNames';
import { describe, expect, it } from 'vitest';

describe('readCharacterNames', () => {
  it("gives every name in the site's order", () => {
    const body = JSON.stringify({
      characters: [{ name: 'Sekional' }, { id: 1 }, { name: 'Otag' }],
    });

    expect(readCharacterNames(body)).toEqual(['Sekional', 'Otag']);
  });

  it.each(['{"characters":[]}', '{"error":"unauthorized"}', '{"characters":', 'null'])(
    'gives none for %s',
    (body) => {
      expect(readCharacterNames(body)).toEqual([]);
    },
  );
});

describe('readCharacters', () => {
  it('gives the ids with the names, skipping entries without both', async () => {
    const { readCharacters } = await import('@main/game/readCharacterNames');
    const body = JSON.stringify({
      characters: [{ id: 7, name: 'Sekional' }, { name: 'NoId' }, { id: 'x', name: 'Otag' }],
    });

    expect(readCharacters(body)).toEqual([
      { id: 7, name: 'Sekional' },
      { id: 'x', name: 'Otag' },
    ]);
  });
});
