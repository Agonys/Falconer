import { Logger } from '@main/logging/Logger';
import { describe, expect, it, vi } from 'vitest';

describe('Logger.processGone', () => {
  it('counts a kill as a crash only while the app is not being ended from outside', () => {
    const crash = vi.spyOn(Logger, 'crash');

    Logger.processGone('gone', { reason: 'killed', exitCode: 9 });
    expect(crash).toHaveBeenCalledTimes(1);

    Logger.expectProcessesToDie();
    Logger.processGone('gone', { reason: 'killed', exitCode: 15 });
    Logger.processGone('gone', { reason: 'launch-failed', exitCode: 1002 });
    expect(crash).toHaveBeenCalledTimes(1);

    Logger.processGone('gone', { reason: 'crashed', exitCode: 139 });
    expect(crash).toHaveBeenCalledTimes(2);
  });
});
