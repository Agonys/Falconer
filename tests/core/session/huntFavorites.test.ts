import { huntFavorites } from '@core/messages/handlers/huntFavorites';
import { createSessionState } from '@core/session/SessionState';
import { describe, expect, it } from 'vitest';

describe('hunt-favorites', () => {
  it('keeps the list the game sent, replacing the earlier one', () => {
    const state = createSessionState();

    huntFavorites.handle({ type: 'hunt-favorites', huntIds: ['demon-hunt', 'rat-hunt'] }, state);
    expect(state.huntFavorites).toEqual(['demon-hunt', 'rat-hunt']);

    huntFavorites.handle({ type: 'hunt-favorites', huntIds: [] }, state);
    expect(state.huntFavorites).toEqual([]);
  });

  it('ignores a message with a wrong list', () => {
    const state = createSessionState();

    huntFavorites.handle({ type: 'hunt-favorites', huntIds: 'demon-hunt' }, state);
    huntFavorites.handle({ type: 'hunt-favorites', huntIds: ['demon-hunt', 7] }, state);

    expect(state.huntFavorites).toBeNull();
  });
});
