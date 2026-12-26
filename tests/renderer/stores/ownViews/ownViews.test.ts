import { ownViews } from '@renderer/stores/ownViews.svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

const HUNTS = [{ id: 'rat-hunt', name: 'Rat Cellars' }];

/** The window's bridge: main's push, and what the store asks of it. */
function stubBridge(answer: unknown = null) {
  let push: (event: unknown) => void = () => {};
  const invoke = vi.fn(async () => answer);
  vi.stubGlobal('window', {
    falconer: {
      subscribe: (_channel: string, listener: typeof push) => {
        push = listener;

        return () => {};
      },
      invoke,
    },
  });
  ownViews.follow();

  return { invoke, push: (event: unknown) => push(event) };
}

describe('ownViews', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps each view of each slot, so a screen opened later has it at once', () => {
    const { push } = stubBridge();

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
    const { invoke } = stubBridge(['demon-hunt']);
    ownViews.load('slot-3', 'huntFavorites');
    await vi.waitFor(() => expect(ownViews.get('slot-3', 'huntFavorites')).toEqual(['demon-hunt']));
    expect(invoke).toHaveBeenCalledWith('game-views:read-own-view', {
      slotId: 'slot-3',
      name: 'huntFavorites',
    });

    stubBridge(null);
    ownViews.load('slot-3', 'huntFavorites');
    await Promise.resolve();
    await Promise.resolve();
    expect(ownViews.get('slot-3', 'huntFavorites')).toEqual(['demon-hunt']);
  });
});
