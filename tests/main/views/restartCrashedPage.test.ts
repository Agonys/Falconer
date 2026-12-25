import { EventEmitter } from 'node:events';
import {
  MAX_RESTARTS,
  RESTART_DELAY_MS,
  RestartBudget,
  restartCrashedPage,
} from '@main/views/restartCrashedPage';
import type { WebContents } from 'electron';
import { describe, expect, it, vi } from 'vitest';

const logger = vi.hoisted(() => ({
  isEndingFromOutside: false,
  warn: () => {},
  error: () => {},
}));
vi.mock('@main/logging/Logger', () => ({ Logger: logger }));

describe('RestartBudget', () => {
  it('allows a few restarts, then none until the oldest is old enough', () => {
    const budget = new RestartBudget(3, 1000);

    expect([0, 10, 20, 30].map((now) => budget.take(now))).toEqual([true, true, true, false]);
    expect(budget.take(999)).toBe(false);
    expect(budget.take(1000)).toBe(true);
  });

  it('keeps restarting a page that crashes only now and then', () => {
    const budget = new RestartBudget(3, 1000);

    expect([0, 1000, 2000, 3000, 4000].every((now) => budget.take(now))).toBe(true);
  });
});

describe('restartCrashedPage', () => {
  function setUp() {
    vi.useFakeTimers();
    const page = Object.assign(new EventEmitter(), { isDestroyed: () => false });
    const load = vi.fn(() => Promise.resolve());
    const events = { onGone: vi.fn(), onBack: vi.fn(), onGiveUp: vi.fn() };
    restartCrashedPage(page as unknown as WebContents, 'page', load, events);
    const crash = async (reason = 'crashed') => {
      page.emit('render-process-gone', {}, { reason });
      await vi.advanceTimersByTimeAsync(RESTART_DELAY_MS);
    };

    return { load, events, crash };
  }

  it('loads the page again after a crash, then leaves one that keeps crashing', async () => {
    const { load, events, crash } = setUp();
    for (let count = 0; count < MAX_RESTARTS; count += 1) await crash();
    expect(load).toHaveBeenCalledTimes(MAX_RESTARTS);
    expect(events.onBack).toHaveBeenCalledTimes(MAX_RESTARTS);
    expect(events.onGiveUp).not.toHaveBeenCalled();

    await crash();
    expect(load).toHaveBeenCalledTimes(MAX_RESTARTS);
    expect(events.onGiveUp).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });

  it('gives up on a page that cannot load again, and ignores a clean exit', async () => {
    const { load, events, crash } = setUp();
    await crash('clean-exit');
    expect(load).not.toHaveBeenCalled();

    load.mockImplementationOnce(() => Promise.reject(new Error('gone')));
    await crash();
    expect(events.onGiveUp).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });

  it('loads nothing while a signal is ending the app, even for a death just before it', async () => {
    const { load, events, crash } = setUp();
    const beforeTheSignal = crash('killed');
    logger.isEndingFromOutside = true;
    await beforeTheSignal;
    await crash('killed');

    expect(load).not.toHaveBeenCalled();
    expect(events.onGone).toHaveBeenCalledOnce();
    logger.isEndingFromOutside = false;
    vi.useRealTimers();
  });
});
