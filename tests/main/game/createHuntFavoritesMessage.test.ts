import { createHuntFavoritesMessage } from '@main/game/hunt/createHuntFavoritesMessage';
import { describe, expect, it } from 'vitest';

describe('createHuntFavoritesMessage', () => {
  it('sends the whole list with the hunt added or taken out', () => {
    expect(createHuntFavoritesMessage(['a-hunt'], 'b-hunt', true)?.huntIds).toEqual([
      'a-hunt',
      'b-hunt',
    ]);
    expect(createHuntFavoritesMessage(['a-hunt', 'b-hunt'], 'a-hunt', false)?.huntIds).toEqual([
      'b-hunt',
    ]);
  });

  it('sends nothing when already as asked, or without the game’s list', () => {
    expect(createHuntFavoritesMessage(['a-hunt'], 'a-hunt', true)).toBeNull();
    expect(createHuntFavoritesMessage([], 'a-hunt', false)).toBeNull();
    expect(createHuntFavoritesMessage(null, 'a-hunt', true)).toBeNull();
  });
});
