import { huntKillRates } from '@renderer/stores/huntKillRates.svelte';
import type { HuntKillRates } from '@shared/views/HuntKillRates';
import { describe, expect, test, vi } from 'vitest';

const invoke = vi.fn<(...args: unknown[]) => Promise<unknown>>();
vi.stubGlobal('window', { falconer: { invoke, log: vi.fn() } });
vi.mock('@renderer/utils/Logger', () => ({ Logger: { error: vi.fn() } }));

const RATES: HuntKillRates = { cave: { countedMs: 1, kills: {} } };

/** Lets the read's answer arrive. */
function settle(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve));
}

describe('huntKillRates', () => {
  test('says not read until the answer, then keeps it through the next read', async () => {
    invoke.mockResolvedValueOnce(RATES).mockReturnValueOnce(new Promise(() => {}));

    huntKillRates.load('kept', 'Kept');
    expect(huntKillRates.get('kept')).toBeNull();
    await settle();
    huntKillRates.load('kept', 'Kept');

    expect(huntKillRates.get('kept')).toEqual(RATES);
    expect(huntKillRates.get('another')).toBeNull();
  });

  test('counts a failed first read as nothing measured', async () => {
    invoke.mockRejectedValueOnce(new Error('no'));

    huntKillRates.load('failed', 'Failed');
    await settle();

    expect(huntKillRates.get('failed')).toEqual({});
  });

  test('keeps what was read before when a later read fails', async () => {
    invoke.mockResolvedValueOnce(RATES).mockRejectedValueOnce(new Error('no'));

    huntKillRates.load('later', 'Later');
    await settle();
    huntKillRates.load('later', 'Later');
    await settle();

    expect(huntKillRates.get('later')).toEqual(RATES);
  });
});
