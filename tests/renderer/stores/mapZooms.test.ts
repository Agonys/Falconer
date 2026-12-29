import { mapZooms } from '@renderer/stores/mapZooms.svelte';
import { stubFalconerApi } from '@tests/renderer/support/stubFalconerApi';
import { afterEach, describe, expect, it, vi } from 'vitest';

const { invoke } = stubFalconerApi(async (channel) =>
  channel === 'shell:map-zooms' ? { 'Some Knight': 20, 'Some Druid': 8 } : undefined,
);

afterEach(() => vi.useRealTimers());

describe('mapZooms', () => {
  it("keeps a zoom changed before the read over the file's", async () => {
    vi.useFakeTimers();
    mapZooms.keep('Some Knight', 30);
    mapZooms.load();
    await vi.runAllTimersAsync();

    expect(mapZooms.of('Some Knight')).toBe(30);
    expect(mapZooms.of('Some Druid')).toBe(8);
    expect(mapZooms.of('Some Monk')).toBeNull();
  });

  it('saves only where the zoom stops', async () => {
    vi.useFakeTimers();
    invoke.mockClear();
    mapZooms.keep('Some Knight', 16);
    mapZooms.keep('Some Knight', 19);
    await vi.runAllTimersAsync();

    expect(invoke.mock.calls).toEqual([
      ['shell:save-map-zoom', { characterName: 'Some Knight', cellSize: 19 }],
    ]);
  });
});
