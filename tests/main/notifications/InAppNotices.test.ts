import { InAppNotices } from '@main/notifications/InAppNotices';
import type { InAppNotification } from '@shared/notifications/inAppNotifications';
import { describe, expect, it } from 'vitest';

describe('InAppNotices', () => {
  it('raises a notification with its own id and the time, unless its kind is off', () => {
    const shown: InAppNotification[] = [];
    const notices = new InAppNotices(
      (notification) => shown.push(notification),
      (kind) => kind === 'levelUp',
      () => 1000,
    );

    notices.raise('slot-1', 'Test', 'levelUp', 'Advanced to level 413.');
    notices.raise('slot-1', 'Test', 'skillUp', 'Sword is now 90.');
    notices.raise('slot-2', 'Other', 'levelUp', 'Advanced to level 8.');

    expect(shown.map(({ id, slotId }) => [id, slotId])).toEqual([
      [1, 'slot-1'],
      [2, 'slot-2'],
    ]);
    expect(shown[0]).toMatchObject({ characterName: 'Test', raisedAt: 1000 });
  });
});
