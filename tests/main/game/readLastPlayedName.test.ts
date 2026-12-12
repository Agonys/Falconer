import { readLastPlayedName } from '@main/game/readLastPlayedName';
import { describe, expect, it } from 'vitest';

describe('readLastPlayedName', () => {
  it("gives the first character in the site's list", () => {
    const body = JSON.stringify({
      characters: [
        { id: 7, name: 'Sekional', level: 232, vocation: 'sorcerer' },
        { id: 9, name: 'Otag', level: 136, vocation: 'sorcerer' },
      ],
      premiumEndsAt: null,
    });

    expect(readLastPlayedName(body)).toBe('Sekional');
  });

  it.each([
    { case: 'an account with no characters', body: '{"characters":[]}' },
    { case: 'no list', body: '{"error":"unauthorized"}' },
    { case: 'a nameless character', body: '{"characters":[{"id":1}]}' },
    { case: 'broken JSON', body: '{"characters":' },
    { case: 'null', body: 'null' },
  ])('gives null for $case', ({ body }) => {
    expect(readLastPlayedName(body)).toBeNull();
  });
});
