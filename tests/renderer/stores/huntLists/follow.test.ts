import { huntLists } from '@renderer/stores/huntLists.svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('huntLists', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps each slot’s list, so a screen opened later has it at once', () => {
    let tell: (update: unknown) => void = () => {};
    vi.stubGlobal('window', {
      falconer: {
        subscribe: (_channel: string, listener: typeof tell) => {
          tell = listener;
          return () => {};
        },
      },
    });
    huntLists.follow();
    const hunts = [{ id: 'rat-hunt', name: 'Rat Cellars' }];

    tell({ slotId: 'slot-1', hunts });

    expect(huntLists.get('slot-1')).toEqual(hunts);
    expect(huntLists.get('slot-2')).toBeNull();
  });
});
