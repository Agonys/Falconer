import { ownViews } from '@renderer/stores/ownViews.svelte';
import { stubFalconerApi } from '@tests/renderer/support/stubFalconerApi';
import { afterEach, describe, expect, it, vi } from 'vitest';

const HUNTS = [{ id: 'rat-hunt', name: 'Rat Cellars' }];

function followViews(answer: unknown = null) {
  const api = stubFalconerApi(async () => answer);
  ownViews.follow();

  return api;
}

describe('ownViews', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps each view of each slot, so a screen opened later has it at once', () => {
    const { push } = followViews();

    push({ slotId: 'slot-1', name: 'huntCatalog', view: HUNTS });
    push({ slotId: 'slot-1', name: 'huntFavorites', view: ['rat-hunt'] });

    expect(ownViews.get('slot-1', 'huntCatalog')).toEqual(HUNTS);
    expect(ownViews.get('slot-1', 'huntFavorites')).toEqual(['rat-hunt']);
    expect(ownViews.get('slot-2', 'huntCatalog')).toBeNull();

    push({ slotId: 'slot-1', name: 'huntFavorites', view: null });
    expect(ownViews.get('slot-1', 'huntFavorites')).toBeNull();
    expect(ownViews.get('slot-1', 'huntCatalog')).toEqual(HUNTS);
  });

  it('reads a view from main, keeping what it has when main has none', async () => {
    const { invoke } = followViews(['demon-hunt']);
    ownViews.load('slot-3', 'huntFavorites');
    await vi.waitFor(() => expect(ownViews.get('slot-3', 'huntFavorites')).toEqual(['demon-hunt']));
    expect(invoke).toHaveBeenCalledWith('game-views:read-own-view', {
      slotId: 'slot-3',
      name: 'huntFavorites',
    });

    followViews(null);
    ownViews.load('slot-3', 'huntFavorites');
    await Promise.resolve();
    await Promise.resolve();
    expect(ownViews.get('slot-3', 'huntFavorites')).toEqual(['demon-hunt']);
  });
});
