import { RestartBudget } from '@main/views/restartCrashedPage';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@main/logging/Logger', () => ({ Logger: { warn: () => {}, error: () => {} } }));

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
