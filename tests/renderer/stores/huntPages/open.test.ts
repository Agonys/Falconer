import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
import { huntPages } from '@renderer/stores/huntPages.svelte';
import { stubFalconerApi } from '@tests/renderer/support/stubFalconerApi';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('huntPages', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('opens a hunt, asking main once per opening, and keeps what came', async () => {
    const values = { npc: { 3031: 1 }, auction: {} };
    const { invoke } = stubFalconerApi(async () => ({
      cyclopedia: null,
      values,
      isAsked: true,
    }));

    huntPages.open('char-1', 'slot-1', 'rat-hunt');
    await vi.waitFor(() => expect(cyclopedia.isAsked('slot-1')).toBe(true));
    expect(huntPages.openHunt('char-1')).toBe('rat-hunt');
    expect(cyclopedia.values).toEqual(values);
    expect(invoke).toHaveBeenCalledTimes(1);

    huntPages.close('char-1');
    expect(huntPages.openHunt('char-1')).toBeNull();
  });
});
