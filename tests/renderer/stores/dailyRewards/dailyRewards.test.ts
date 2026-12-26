import { dailyRewards } from '@renderer/stores/dailyRewards.svelte';
import { ownViews } from '@renderer/stores/ownViews.svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

const ROD = { itemId: 28544, name: 'training rod', recommended: true };

/** The window's bridge: main's push, and what the store asks of it. */
function stubBridge() {
  let push: (event: { slotId: string; name: string; view: (typeof ROD)[] | null }) => void =
    () => {};
  const invoke = vi.fn(async () => true);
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

  return {
    invoke,
    push: (slotId: string, choices: (typeof ROD)[] | null) =>
      push({ slotId, name: 'dailyReward', view: choices }),
  };
}

describe('dailyRewards', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('puts the popup off until minimal mode is opened again', () => {
    const { push } = stubBridge();
    push('slot-1', [ROD]);
    expect(dailyRewards.shownFor('slot-1')).toEqual([ROD]);
    expect(dailyRewards.shownFor('slot-2')).toBeNull();

    dailyRewards.dismiss('slot-1');
    expect(dailyRewards.shownFor('slot-1')).toBeNull();

    dailyRewards.reopen('slot-1');
    expect(dailyRewards.shownFor('slot-1')).toEqual([ROD]);
  });

  it('marks a reward put off as pending until it is claimed or dropped, sending nothing', () => {
    const { invoke, push } = stubBridge();
    push('slot-2', [ROD]);
    expect(dailyRewards.isPutOff('slot-2')).toBe(false);

    dailyRewards.dismiss('slot-2');
    expect(dailyRewards.isPutOff('slot-2')).toBe(true);

    dailyRewards.reopen('slot-2');
    expect(dailyRewards.isPutOff('slot-2')).toBe(false);
    expect(dailyRewards.shownFor('slot-2')).toEqual([ROD]);

    dailyRewards.dismiss('slot-2');
    push('slot-2', null);
    expect(dailyRewards.isPutOff('slot-2')).toBe(false);
    expect(invoke).not.toHaveBeenCalled();
  });

  it('sends one claim while it waits for the answer', () => {
    vi.useFakeTimers();
    const { invoke, push } = stubBridge();
    push('slot-3', [ROD]);

    dailyRewards.claim('slot-3', ROD.itemId);
    dailyRewards.claim('slot-3', ROD.itemId);
    expect(invoke).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(5000);
    expect(dailyRewards.claimOf('slot-3')?.failure).toBe('No answer from the game.');

    push('slot-3', null);
    expect(dailyRewards.shownFor('slot-3')).toBeNull();
    expect(dailyRewards.claimOf('slot-3')).toBeNull();
  });
});
