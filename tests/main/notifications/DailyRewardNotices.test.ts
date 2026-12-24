import type { AppNotification } from '@main/notifications/AppNotification';
import { DailyRewardNotices } from '@main/notifications/DailyRewardNotices';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('DailyRewardNotices', () => {
  let shown: AppNotification[];
  let isOn: boolean;
  let notices: DailyRewardNotices;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-24T01:00:00Z'));
    shown = [];
    isOn = true;
    notices = new DailyRewardNotices(
      (notification) => shown.push(notification),
      () => isOn,
    );
  });

  afterEach(() => vi.useRealTimers());

  it('tells of each character once until the server resets', () => {
    notices.add('slot-1', 'Sekional');
    notices.add('slot-1', 'Sekional');
    notices.add('slot-2', 'Brynja');
    expect(shown.map(({ body }) => body)).toEqual([
      'Sekional can claim a training weapon',
      'Brynja can claim a training weapon',
    ]);

    vi.setSystemTime(new Date('2026-12-24T02:00:00Z'));
    notices.add('slot-1', 'Sekional');
    expect(shown).toHaveLength(3);
  });

  it('shows nothing while it is off', () => {
    isOn = false;
    notices.add('slot-1', 'Sekional');

    expect(shown).toEqual([]);
  });
});
