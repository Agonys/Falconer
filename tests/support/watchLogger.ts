import { afterEach, beforeEach, vi } from 'vitest';

const LEVELS = ['info', 'warn', 'error'] as const;

/** Called at the top of a test file: its tests can expect the logger's calls, each test its own. */
export function watchLogger(logger: Record<(typeof LEVELS)[number], () => void>): void {
  beforeEach(() => {
    for (const level of LEVELS) vi.spyOn(logger, level);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });
}
